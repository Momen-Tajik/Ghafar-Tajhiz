using BusinessLogic.FavoriteServices;
using Ghafar_Tajhiz.Models;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Ghafar_Tajhiz.Controllers
{
    public class FavoriteController : Controller
    {
        private readonly FavoriteService _favoriteService;

        public FavoriteController(
            FavoriteService favoriteService)
        {
            _favoriteService = favoriteService;
        }


        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Toggle(
            [FromBody] FavoriteToggleRequest? model)
        {
            // Authentication Check

            if (User.Identity?.IsAuthenticated != true)
            {
                return Unauthorized(new
                {
                    res = false,
                    requiresLogin = true,
                    msg = "برای استفاده از علاقه‌مندی‌ها ابتدا وارد حساب کاربری شوید."
                });
            }


            if (model == null || model.ProductId <= 0)
            {
                return BadRequest(new
                {
                    res = false,
                    msg = "اطلاعات محصول معتبر نیست."
                });
            }


            // Get Current User ID

            var userIdClaim =
                User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out var userId))
            {
                return Unauthorized(new
                {
                    res = false,
                    msg = "لطفاً دوباره وارد حساب کاربری شوید."
                });
            }


            // Toggle Favorite

            var result =
                await _favoriteService.ToggleFavorite(
                    userId,
                    model.ProductId);


            if (!result.Success)
            {
                return BadRequest(new
                {
                    res = false,
                    msg = result.Message
                });
            }


            return Ok(new
            {
                res = true,
                isFavorite = result.IsFavorite,
                msg = result.Message
            });
        }
    }
}