using BusinessLogic.BasketItemServices;
using BusinessLogic.BasketItemServices.Models;
using BusinessLogic.BasketServices;
using BusinessLogic.BasketServices.Models;
using DataAccess.Models;
using Ghafar_Tajhiz.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Ghafar_Tajhiz.Controllers
{
    [Authorize]
    public class OrderController : Controller
    {
        private readonly BasketService _basketService;
        private readonly BasketItemService _basketItemService;
        private readonly UserManager<User> _userManager;
        public OrderController(
            BasketService basketService,
            BasketItemService basketItemService,
            UserManager<User> userManager)
        {
            _basketService = basketService;
            _basketItemService = basketItemService;
            _userManager = userManager;
        }


        // =========================================================
        // Index
        // =========================================================

        [HttpGet]
        public IActionResult Index()
        {
            return View();
        }


        // =========================================================
        // Add To Basket
        // =========================================================

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> AddToBasket(
            [FromBody] AddBasketDto model)
        {
            if (model == null || model.Qty <= 0)
            {
                return BadRequest(new
                {
                    res = false,
                    msg = "اطلاعات نامعتبر است."
                });
            }


            var userId = GetCurrentUserId();

            if (!userId.HasValue)
            {
                return Unauthorized(new
                {
                    res = false,
                    msg = "لطفاً ابتدا وارد حساب کاربری شوید."
                });
            }


            var result = await _basketService.AddToBasket(
                model.ProductId,
                model.Qty,
                userId.Value);


            if (!result.Succeeded)
            {
                if (result.Status == AddToBasketStatus.Error)
                {
                    return StatusCode(500, new
                    {
                        res = false,
                        msg = result.Message
                    });
                }

                return BadRequest(new
                {
                    res = false,
                    msg = result.Message
                });
            }


            return Ok(new
            {
                res = true,
                msg = result.Message
            });
        }


        // =========================================================
        // Basket
        // =========================================================

        [HttpGet]
        public async Task<IActionResult> Basket()
        {
            var userId = GetCurrentUserId();

            if (!userId.HasValue)
                return Unauthorized();

            var data = await _basketService.GetUserBasket(userId.Value);

            var user = await _userManager.FindByIdAsync(
                userId.Value.ToString());

            ViewBag.DefaultAddress = user?.DefaultAddress ?? "";
            ViewBag.DefaultMobile = user?.PhoneNumber ?? "";

            return View(data);
        }


        // =========================================================
        // Remove Basket Item
        // =========================================================

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> RemoveBasketItem(
            [FromBody] RemoveBasketItemDto model)
        {
            if (model == null ||
                model.BasketItemId <= 0)
            {
                return BadRequest(new
                {
                    res = false,
                    msg = "شناسه سبد خرید نامعتبر است."
                });
            }


            var userId = GetCurrentUserId();

            if (!userId.HasValue)
            {
                return Unauthorized(new
                {
                    res = false,
                    msg = "لطفاً ابتدا وارد حساب کاربری شوید."
                });
            }


            var result =
                await _basketItemService.RemoveBasketItem(
                    model.BasketItemId,
                    userId.Value);


            if (!result)
            {
                return NotFound(new
                {
                    res = false,
                    msg = "آیتم سبد خرید پیدا نشد."
                });
            }


            return Ok(new
            {
                res = true,
                msg = "محصول از سبد خرید حذف شد."
            });
        }

        // =========================================================
        // Update Basket Item
        // =========================================================



        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> UpdateBasketItemQty(
        [FromBody] UpdateBasketItemQtyDto model)
        {
            if (model == null || !ModelState.IsValid)
            {
                return BadRequest(new { res = false, msg = "اطلاعات نامعتبر است." });
            }

            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(new
                {
                    res = false,
                    msg = "لطفاً ابتدا وارد حساب کاربری شوید."
                });
            }

            var result = await _basketItemService.UpdateQtyAsync(
                model.BasketItemId, model.Qty, userId.Value);

            return result.Status switch
            {
                UpdateQtyStatus.Success => Ok(new
                {
                    res = true,
                    msg = result.Message,
                    qty = result.Qty,
                    unitPrice = result.UnitPrice,
                    lineTotal = result.LineTotal,
                    basketTotal = result.BasketTotal,
                    basketCount = result.BasketCount,
                    maxQty = result.MaxQty
                }),

                UpdateQtyStatus.NotFound => NotFound(new
                {
                    res = false,
                    msg = result.Message
                }),

                UpdateQtyStatus.Error => StatusCode(500, new
                {
                    res = false,
                    msg = result.Message
                }),

                _ => BadRequest(new
                {
                    res = false,
                    msg = result.Message,
                    qty = result.Qty,
                    maxQty = result.MaxQty
                })
            };
        }

        // =========================================================
        // Submit Payment + Receipt
        // =========================================================

        [HttpPost]
        [ValidateAntiForgeryToken]

        public async Task<IActionResult> Pay([FromForm] PayDto model)
        {
            if (!ModelState.IsValid)
            {
                TempData["Error"] = "اطلاعات وارد شده صحیح نیست.";
                return RedirectToAction(nameof(Basket));
            }

            var userId = GetCurrentUserId();

            if (!userId.HasValue)
                return Unauthorized();

            if (model.Receipt == null || model.Receipt.Length == 0)
            {
                TempData["Error"] = "لطفاً رسید پرداخت را آپلود کنید.";
                return RedirectToAction(nameof(Basket));
            }

            var result = await _basketService.Pay(
                model.Mobile,
                model.Address,
                model.PayerCardLastFour,
                model.BankTrackingCode,
                model.Receipt,
                userId.Value);

            if (!result)
            {
                TempData["Error"] = "ثبت سفارش انجام نشد.";
                return RedirectToAction(nameof(Basket));
            }

            // فقط در صورت انتخاب کاربر، آدرس پیش‌فرض تغییر می‌کند.
            if (model.SaveAsDefaultAddress)
            {
                var user = await _userManager.FindByIdAsync(
                    userId.Value.ToString());

                if (user != null)
                {
                    user.DefaultAddress = model.Address.Trim();

                    await _userManager.UpdateAsync(user);
                }
            }

            TempData["Success"] =
                "رسید با موفقیت ثبت شد و سفارش در انتظار بررسی پرداخت است.";

            return RedirectToAction("Index", "Profile");
        }


        // =========================================================
        // Basket Count
        // =========================================================

        [AllowAnonymous]
        [HttpGet]
        public async Task<IActionResult> GetBasketCount()
        {
            var userId = GetCurrentUserId();

            if (!userId.HasValue)
                return Ok(0);


            var count =
                await _basketService.GetBasketItemCountAsync(
                    userId.Value);


            return Ok(count);
        }


        // =========================================================
        // Current User ID
        // =========================================================

        private int? GetCurrentUserId()
        {
            var claim =
                User.FindFirstValue(
                    ClaimTypes.NameIdentifier);


            if (int.TryParse(
                    claim,
                    out var userId))
            {
                return userId;
            }


            return null;
        }
    }
}