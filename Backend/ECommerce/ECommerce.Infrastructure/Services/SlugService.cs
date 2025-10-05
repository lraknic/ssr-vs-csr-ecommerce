using ECommerce.Application.Common.Interfaces;
using ECommerce.Domain.Entities;
using ECommerce.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using System.Text.RegularExpressions;

namespace ECommerce.Infrastructure.Services
{
    public class SlugService : ISlugService
    {
        private readonly ECommerceDbContext _context;

        public SlugService(ECommerceDbContext context)
        {
            _context = context;
        }

        public string GenerateSlug(string text)
        {
            if (string.IsNullOrWhiteSpace(text))
                return string.Empty;

            var slug = text.ToLowerInvariant()
                .Replace("č", "c")
                .Replace("ć", "c")
                .Replace("đ", "d")
                .Replace("š", "s")
                .Replace("ž", "z");

            slug = Regex.Replace(slug, @"[^a-z0-9\s-]", "");
            slug = Regex.Replace(slug, @"\s+", "-");
            slug = Regex.Replace(slug, @"-+", "-");
            slug = slug.Trim('-');

            return slug;
        }

        public async Task<string> EnsureUniqueSlugAsync<T>(string baseSlug, int? excludeId = null) where T : class
        {
            var slug = baseSlug;
            var counter = 1;

            while (await IsSlugTakenAsync<T>(slug, excludeId))
            {
                slug = $"{baseSlug}-{counter}";
                counter++;
            }

            return slug;
        }

        private async Task<bool> IsSlugTakenAsync<T>(string slug, int? excludeId) where T : class
        {
            if (typeof(T) == typeof(Category))
            {
                var query = _context.Categories.Where(c => c.Slug == slug);
                if (excludeId.HasValue)
                    query = query.Where(c => c.Id != excludeId.Value);
                return await query.AnyAsync();
            }

            if (typeof(T) == typeof(Product))
            {
                var query = _context.Products.Where(p => p.Slug == slug);
                if (excludeId.HasValue)
                    query = query.Where(p => p.Id != excludeId.Value);
                return await query.AnyAsync();
            }

            return false;
        }
    }
}