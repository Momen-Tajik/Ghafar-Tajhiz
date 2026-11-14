namespace BusinessLogic.BasketServices.Models
{
    public enum AddToBasketStatus
    {
        Success,
        InvalidRequest,
        ProductUnavailable,
        NotEnoughStock,
        Error
    }

    public sealed class AddToBasketResult
    {
        public AddToBasketStatus Status { get; init; }

        public string Message { get; init; } = string.Empty;

        public bool Succeeded => Status == AddToBasketStatus.Success;

        public static AddToBasketResult Ok(string message) =>
            new() { Status = AddToBasketStatus.Success, Message = message };

        public static AddToBasketResult Fail(
            AddToBasketStatus status,
            string message) =>
            new() { Status = status, Message = message };
    }
}