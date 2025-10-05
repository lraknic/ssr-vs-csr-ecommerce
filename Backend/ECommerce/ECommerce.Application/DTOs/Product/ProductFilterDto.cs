using System.ComponentModel.DataAnnotations;

namespace ECommerce.Application.DTOs.Product
{
    public class ProductFilterDto
    {
        public int? CategoryId { get; set; }
        public decimal? MinPrice { get; set; }
        public decimal? MaxPrice { get; set; }
        public string? Brand { get; set; }
        public bool? IsAvailable { get; set; }
        public bool? isFeatured { get; set; }
        public string? SearchTerm { get; set; }

        public ProductSortBy SortBy { get; set; } = ProductSortBy.CreatedAt;
        public SortDirection SortDirection { get; set; } = SortDirection.Ascending;

        [Range(1, int.MaxValue)]
        public int Page { get; set; } = 1;

        [Range(1, 100)]
        public int PageSize { get; set; } = 10;
    }
}
