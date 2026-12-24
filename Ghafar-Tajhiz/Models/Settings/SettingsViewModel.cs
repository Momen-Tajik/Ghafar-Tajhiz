
using System.ComponentModel.DataAnnotations;

namespace Ghafar_Tajhiz.Models.Settings
{
    public class SettingsViewModel
    {
        [Required(ErrorMessage = "نام و نام خانوادگی الزامی است")]
        [StringLength(100)]
        public string FullName { get; set; } = string.Empty;

        [Required(ErrorMessage = "شماره موبایل الزامی است")]
        [RegularExpression(
            @"^09[0-9]{9}$",
            ErrorMessage = "شماره موبایل معتبر نیست")]
        public string Mobile { get; set; } = string.Empty;

        [StringLength(500, MinimumLength = 10,
            ErrorMessage = "آدرس باید بین 10 تا 500 کاراکتر باشد")]
        public string? DefaultAddress { get; set; }
    }
}


