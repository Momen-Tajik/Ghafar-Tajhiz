using BusinessLogic.BasketItemServices.Models;
using DataAccess.Data;
using DataAccess.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace BusinessLogic.BasketItemServices
{
    public class BasketItemService
    {
        private readonly GhafarTajhizShopDbContext _context;
        private readonly ILogger<BasketItemService> _logger;

        public BasketItemService(
            GhafarTajhizShopDbContext context,
            ILogger<BasketItemService> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task<bool> RemoveBasketItem(
            int basketItemId,
            int userId)
        {
            var basketItem = await _context.BasketItems
                .FirstOrDefaultAsync(i =>
                    i.BasketItemId == basketItemId &&
                    i.Basket.UserId == userId &&
                    i.Basket.Status == BasketStatus.PendingPayment);

            if (basketItem == null)
                return false;

            _context.BasketItems.Remove(basketItem);

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateException ex)
            {
                _logger.LogError(
                    ex,
                    "Failed to remove basket item {BasketItemId} for user {UserId}",
                    basketItemId,
                    userId);

                return false;
            }

            return true;
        }

        private const int MaxQtyPerItem = 100; // سقف مجاز هر آیتم، دلخواه

        public async Task<UpdateQtyResult> UpdateQtyAsync(
            int basketItemId,
            int qty,
            int userId)
        {
            if (basketItemId <= 0 || userId <= 0 || qty <= 0 || qty > MaxQtyPerItem)
            {
                return new UpdateQtyResult
                {
                    Status = UpdateQtyStatus.InvalidQty,
                    Message = $"تعداد باید بین ۱ تا {MaxQtyPerItem} باشد."
                };
            }

            var basketItem = await _context.BasketItems
                .Include(i => i.Product)
                .FirstOrDefaultAsync(i =>
                    i.BasketItemId == basketItemId &&
                    i.Basket.UserId == userId &&
                    i.Basket.Status == BasketStatus.PendingPayment);

            if (basketItem == null)
            {
                return new UpdateQtyResult
                {
                    Status = UpdateQtyStatus.NotFound,
                    Message = "آیتم سبد خرید پیدا نشد."
                };
            }

            var product = basketItem.Product;

            if (product == null || !product.IsAvailable || product.StockQuantity <= 0)
            {
                return new UpdateQtyResult
                {
                    Status = UpdateQtyStatus.ProductUnavailable,
                    Message = "این محصول در حال حاضر موجود نیست.",
                    Qty = basketItem.Qty,
                    MaxQty = 0
                };
            }

            if (qty > product.StockQuantity)
            {
                return new UpdateQtyResult
                {
                    Status = UpdateQtyStatus.InsufficientStock,
                    Message = $"حداکثر موجودی این محصول {product.StockQuantity} عدد است.",
                    Qty = basketItem.Qty,
                    MaxQty = product.StockQuantity
                };
            }

            basketItem.Qty = qty;
            basketItem.UnitPrice = product.Price; // هماهنگ با AddToBasket

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateException ex)
            {
                _logger.LogError(ex,
                    "Failed to update qty of basket item {BasketItemId} for user {UserId}",
                    basketItemId, userId);

                return new UpdateQtyResult
                {
                    Status = UpdateQtyStatus.Error,
                    Message = "به‌روزرسانی تعداد انجام نشد."
                };
            }

            var items = _context.BasketItems
                .AsNoTracking()
                .Where(i => i.BasketId == basketItem.BasketId);

            var basketTotal = await items.SumAsync(i => i.Qty * i.UnitPrice);
            var basketCount = await items.SumAsync(i => i.Qty);

            return new UpdateQtyResult
            {
                Status = UpdateQtyStatus.Success,
                Message = "تعداد به‌روزرسانی شد.",
                Qty = basketItem.Qty,
                UnitPrice = basketItem.UnitPrice,
                LineTotal = basketItem.Qty * basketItem.UnitPrice,
                BasketTotal = basketTotal,
                BasketCount = basketCount,
                MaxQty = product.StockQuantity
            };
        }
    }
}