using System.ComponentModel.DataAnnotations;

namespace Ghafar_Tajhiz.Models
{
    public class UpdateBasketItemQtyDto
    {
        [Range(1, int.MaxValue)]
        public int BasketItemId { get; set; }

        [Range(1, 100)]
        public int Qty { get; set; }
    }
}