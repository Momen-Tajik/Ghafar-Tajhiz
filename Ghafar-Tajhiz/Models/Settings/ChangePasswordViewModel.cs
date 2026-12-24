
using System.ComponentModel.DataAnnotations;

namespace Ghafar_Tajhiz.Models.Settings
{
    public class ChangePasswordViewModel
    {
        [Required(ErrorMessage = "رمز فعلی الزامی است")]
        [DataType(DataType.Password)]
        public string CurrentPassword { get; set; } = string.Empty;

        [Required(ErrorMessage = "رمز جدید الزامی است")]
        [MinLength(6, ErrorMessage = "رمز عبور حداقل باید ۶ کاراکتر باشد")]
        [DataType(DataType.Password)]
        public string NewPassword { get; set; } = string.Empty;

        [Required(ErrorMessage = "تکرار رمز جدید الزامی است")]
        [Compare(nameof(NewPassword),
            ErrorMessage = "رمزهای عبور یکسان نیستند")]
        [DataType(DataType.Password)]
        public string ConfirmPassword { get; set; } = string.Empty;
    }
}
