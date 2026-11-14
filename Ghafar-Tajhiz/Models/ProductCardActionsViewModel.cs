namespace Ghafar_Tajhiz.ViewModels
{
    public class ProductCardActionsViewModel
    {
        public int ProductId { get; init; }

        public int StockQuantity { get; init; }

        public bool IsAvailable { get; init; } = true;

        public bool CanBuy => IsAvailable && StockQuantity > 0;
    }
}