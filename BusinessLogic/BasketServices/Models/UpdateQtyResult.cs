namespace BusinessLogic.BasketItemServices.Models
{
    public enum UpdateQtyStatus
    {
        Success,
        NotFound,
        InvalidQty,
        ProductUnavailable,
        InsufficientStock,
        Error
    }

    public class UpdateQtyResult
    {
        public UpdateQtyStatus Status { get; init; }
        public string Message { get; init; } = string.Empty;

        public int Qty { get; init; }
        public decimal UnitPrice { get; init; }
        public decimal LineTotal { get; init; }
        public decimal BasketTotal { get; init; }
        public int BasketCount { get; init; }

        // حداکثر تعداد مجاز (موجودی انبار)، برای اصلاح UI
        public int MaxQty { get; init; }

        public bool IsSuccess => Status == UpdateQtyStatus.Success;
    }
}