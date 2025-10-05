using ECommerce.Application.Common.Interfaces;
using ECommerce.Application.DTOs.Product;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.Api.Controllers
{
    [ApiController]
    [Route("api/products/{productId}/images")]
    public class ProductImagesController : ControllerBase
    {
        private readonly IProductImageService _productImageService;
        private readonly IFileService _fileService;

        public ProductImagesController(IProductImageService productImageService, IFileService fileService)
        {
            _productImageService = productImageService;
            _fileService = fileService;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<ProductImageDto>>> GetProductImages(int productId)
        {
            var images = await _productImageService.GetProductImagesAsync(productId);
            return Ok(images);
        }

        [HttpGet("{imageId}")]
        public async Task<ActionResult<ProductImageDto>> GetProductImage(int productId, int imageId)
        {
            var image = await _productImageService.GetProductImageByIdAsync(imageId);
            if (image == null)
                return NotFound("Image not found");

            return Ok(image);
        }

        [HttpPut("{imageId}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<ProductImageDto>> UpdateProductImage(int productId, int imageId, UpdateProductImageDto updateDto)
        {
            var image = await _productImageService.UpdateProductImageAsync(imageId, updateDto);
            if (image == null)
                return NotFound("Image not found");

            return Ok(image);
        }

        [HttpDelete("{imageId}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult> DeleteProductImage(int productId, int imageId)
        {
            var result = await _productImageService.DeleteProductImageAsync(imageId);
            if (!result)
                return NotFound("Image not found");

            return NoContent();
        }

        [HttpPut("reorder")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult> ReorderImages(int productId, [FromBody] Dictionary<int, int> imageOrderMap)
        {
            var result = await _productImageService.ReorderImagesAsync(productId, imageOrderMap);
            if (!result)
                return BadRequest("Failed to reorder images");

            return NoContent();
        }

        [HttpPost("upload-multiple")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<IEnumerable<ProductImageDto>>> UploadMultipleImages(
            int productId,
            [FromForm] List<IFormFile> images,
            [FromForm] List<string>? altTexts = null,
            [FromForm] int startDisplayOrder = 1)
        {
            if (images == null || !images.Any())
                return BadRequest("No image files provided");

            var allowedTypes = new[] { "image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp" };
            var uploadedImages = new List<ProductImageDto>();

            try
            {
                for (int i = 0; i < images.Count; i++)
                {
                    var image = images[i];

                    if (!allowedTypes.Contains(image.ContentType.ToLower()))
                        return BadRequest($"Invalid file type for {image.FileName}. Only JPEG, PNG, GIF, and WebP are allowed.");

                    if (image.Length > 5 * 1024 * 1024)
                        return BadRequest($"File size for {image.FileName} must be less than 5MB");

                    using var stream = image.OpenReadStream();
                    var filePath = await _fileService.SaveFileAsync(stream, image.FileName, "products");
                    var imageUrl = _fileService.GetFileUrl(filePath);

                    var createDto = new CreateProductImageDto
                    {
                        AltText = altTexts != null && i < altTexts.Count ? altTexts[i] : null,
                        DisplayOrder = startDisplayOrder + i
                    };

                    var productImage = await _productImageService.AddProductImageAsync(productId, imageUrl, createDto);
                    uploadedImages.Add(productImage);
                }

                return Ok(uploadedImages);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Error uploading images: {ex.Message}");
            }
        }
    }
}
