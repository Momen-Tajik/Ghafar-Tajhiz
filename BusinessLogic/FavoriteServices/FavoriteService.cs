using DataAccess.Data;
using DataAccess.Models;
using Microsoft.EntityFrameworkCore;

namespace BusinessLogic.FavoriteServices
{
    public class FavoriteService
    {
        private readonly GhafarTajhizShopDbContext _context;

        public FavoriteService(
            GhafarTajhizShopDbContext context)
        {
            _context = context;
        }


        // =====================================================
        // Get Favorite Product IDs
        // =====================================================

        public async Task<HashSet<int>> GetFavoriteProductIds(
    int userId)
        {
            if (userId <= 0)
                return new HashSet<int>();

            var productIds = await _context.FavoriteProducts
                .AsNoTracking()
                .Where(f => f.UserId == userId)
                .Select(f => f.ProductId)
                .ToListAsync();

            return productIds.ToHashSet();
        }


        // =====================================================
        // Check Favorite
        // =====================================================

        public async Task<bool> IsFavorite(
            int userId,
            int productId)
        {
            if (userId <= 0 || productId <= 0)
                return false;

            return await _context.FavoriteProducts
                .AnyAsync(f =>
                    f.UserId == userId &&
                    f.ProductId == productId);
        }


        // =====================================================
        // Get Favorite Products
        // =====================================================

        public async Task<IReadOnlyList<Product>>
            GetFavoriteProducts(int userId)
        {
            if (userId <= 0)
                return new List<Product>();

            return await _context.FavoriteProducts
                .AsNoTracking()
                .Where(f => f.UserId == userId)
                .OrderByDescending(f => f.CreatedAt)
                .Select(f => f.Product)
                .ToListAsync();
        }


        // =====================================================
        // Toggle Favorite
        // =====================================================

        public async Task<(
            bool Success,
            bool IsFavorite,
            string Message)> ToggleFavorite(
                int userId,
                int productId)
        {
            if (userId <= 0 || productId <= 0)
            {
                return (
                    false,
                    false,
                    "اطلاعات نامعتبر است."
                );
            }

            var productExists =
                await _context.Products
                    .AnyAsync(p =>
                        p.ProductId == productId);

            if (!productExists)
            {
                return (
                    false,
                    false,
                    "محصول موردنظر پیدا نشد."
                );
            }

            var favorite =
                await _context.FavoriteProducts
                    .FirstOrDefaultAsync(f =>
                        f.UserId == userId &&
                        f.ProductId == productId);


            // Remove Favorite

            if (favorite != null)
            {
                _context.FavoriteProducts.Remove(favorite);

                await _context.SaveChangesAsync();

                return (
                    true,
                    false,
                    "محصول از علاقه‌مندی‌های شما حذف شد."
                );
            }


            // Add Favorite

            var newFavorite = new FavoriteProduct
            {
                UserId = userId,
                ProductId = productId,
                CreatedAt = DateTime.Now
            };

            await _context.FavoriteProducts.AddAsync(newFavorite);

            await _context.SaveChangesAsync();

            return (
                true,
                true,
                "محصول به علاقه‌مندی‌های شما اضافه شد."
            );
        }
    }
}