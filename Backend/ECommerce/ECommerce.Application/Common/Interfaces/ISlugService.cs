namespace ECommerce.Application.Common.Interfaces
{
    public interface ISlugService
    {
        string GenerateSlug(string text);
        Task<string> EnsureUniqueSlugAsync<T>(string baseSlug, int? excludeId = null) where T : class;
    }
}
