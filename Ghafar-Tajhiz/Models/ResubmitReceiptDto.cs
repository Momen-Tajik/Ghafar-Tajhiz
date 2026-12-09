using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http;

namespace Ghafar_Tajhiz.Models
{
    public class ResubmitReceiptDto
    {
        [Range(1, int.MaxValue)]
        public int BasketId { get; set; }

        [Required(ErrorMessage = "چهار رقم آخر کارت الزامی است.")]
        [RegularExpression(
            @"^[0-9]{4}$",
            ErrorMessage = "چهار رقم آخر کارت باید دقیقاً ۴ رقم باشد.")]
        public string PayerCardLastFour { get; set; } = string.Empty;

        [Required(ErrorMessage = "کد پیگیری بانکی الزامی است.")]
        [RegularExpression(
            @"^[0-9]{4,100}$",
            ErrorMessage = "کد پیگیری باید بین ۴ تا ۱۰۰ رقم باشد.")]
        public string BankTrackingCode { get; set; } = string.Empty;

        [Required(ErrorMessage = "انتخاب رسید الزامی است.")]
        public IFormFile? Receipt { get; set; }
    }
}