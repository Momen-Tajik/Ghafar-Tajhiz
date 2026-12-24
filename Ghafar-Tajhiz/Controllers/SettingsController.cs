
using BusinessLogic.AccountSettingsServices;
using Ghafar_Tajhiz.Models.Settings;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Ghafar_Tajhiz.Controllers
{
    [Authorize]
    public class SettingsController : Controller
    {
        private readonly AccountSettingsService _service;

        public SettingsController(AccountSettingsService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IActionResult> Setting()
        {
            var userId = GetCurrentUserId();

            if (userId == null)
                return Unauthorized();

            var user = await _service.GetUserAsync(userId.Value);

            if (user == null)
                return NotFound();

            var model = new SettingsViewModel
            {
                FullName = user.FullName ?? "",
                Mobile = user.PhoneNumber ?? "",
                DefaultAddress = user.DefaultAddress
            };

            return View("~/Views/Profile/Setting.cshtml", model);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> UpdateProfile(
            SettingsViewModel model)
        {
            if (!ModelState.IsValid)
                return View("~/Views/Profile/Setting.cshtml", model);

            var userId = GetCurrentUserId();

            if (userId == null)
                return Unauthorized();

            var result = await _service.UpdateProfileAsync(
                userId.Value,
                model.FullName,
                model.DefaultAddress ?? "");

            if (!result.Succeeded)
            {
                foreach (var error in result.Errors)
                    ModelState.AddModelError("", error.Description);

                return View("~/Views/Profile/Setting.cshtml", model);
            }

            if (!string.IsNullOrWhiteSpace(model.Mobile))
            {
                var mobileResult = await _service.UpdateMobileAsync(
                    userId.Value,
                    model.Mobile);

                if (!mobileResult.Succeeded)
                {
                    foreach (var error in mobileResult.Errors)
                        ModelState.AddModelError("", error.Description);

                    return View("~/Views/Profile/Setting.cshtml", model);
                }
            }

            TempData["Success"] = "اطلاعات حساب با موفقیت ذخیره شد.";

            return RedirectToAction(nameof(Setting));
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> ChangePassword(
            ChangePasswordViewModel model)
        {
            if (!ModelState.IsValid)
            {
                TempData["Error"] = "اطلاعات رمز عبور معتبر نیست.";
                return RedirectToAction(nameof(Setting));
            }

            var userId = GetCurrentUserId();

            if (userId == null)
                return Unauthorized();

            var result = await _service.ChangePasswordAsync(
                userId.Value,
                model.CurrentPassword,
                model.NewPassword);

            if (!result.Succeeded)
            {
                TempData["Error"] = string.Join(
                    " ",
                    result.Errors.Select(e => e.Description));

                return RedirectToAction(nameof(Setting));
            }

            TempData["Success"] = "رمز عبور با موفقیت تغییر کرد.";

            return RedirectToAction(nameof(Setting));
        }

        private int? GetCurrentUserId()
        {
            var claim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            return int.TryParse(claim, out var userId)
                ? userId
                : null;
        }
    }
}
