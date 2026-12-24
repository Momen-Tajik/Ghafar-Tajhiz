
using Microsoft.AspNetCore.Http;
using System.ComponentModel.DataAnnotations;

namespace Ghafar_Tajhiz.Models
{
    public class PayDto
    {
        [Required(ErrorMessage = "آدرس الزامی است")]
        [StringLength(
            500,
            MinimumLength = 10,
            ErrorMessage = "آدرس باید بین 10 تا 500 کاراکتر باشد")]
        public string Address { get; set; } = string.Empty;


        [Required(ErrorMessage = "شماره موبایل الزامی است")]
        [RegularExpression(
            @"^09[0-9]{9}$",
            ErrorMessage = "فرمت شماره موبایل نامعتبر است")]
        public string Mobile { get; set; } = string.Empty;


        [Required(ErrorMessage = "چهار رقم آخر کارت الزامی است")]
        [RegularExpression(
            @"^[0-9]{4}$",
            ErrorMessage = "چهار رقم آخر کارت باید دقیقاً ۴ رقم باشد")]
        public string PayerCardLastFour { get; set; } = string.Empty;


        [Required(ErrorMessage = "کد پیگیری بانکی الزامی است")]
        [RegularExpression(
            @"^[0-9]{4,100}$",
            ErrorMessage = "کد پیگیری باید بین ۴ تا ۱۰۰ رقم باشد")]
        public string BankTrackingCode { get; set; } = string.Empty;


        [Required(ErrorMessage = "آپلود رسید الزامی است")]
        public IFormFile? Receipt { get; set; }

        public bool SaveAsDefaultAddress { get; set; }
    }
}
