using BusinessLogic.CommentServices;
using BusinessLogic.FavoriteServices;
using BusinessLogic.ProductServices;
using Ghafar_Tajhiz.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Ghafar_Tajhiz.Controllers
{
    public class ProductController : Controller
    {
        private readonly ProductService _productService;
        private readonly CommentService _commentService;
        private readonly FavoriteService _favoriteService;
        public ProductController(
            ProductService productService,
            CommentService commentService,
            FavoriteService favoriteService)
        {
            _productService = productService;
            _commentService = commentService;
            _favoriteService = favoriteService;
        }

        [HttpGet]
        public async Task<IActionResult> Index(int id)
        {
            if (id <= 0)
                return BadRequest();

            var product =
                await _productService.GetProductById(id);

            if (product == null)
                return NotFound();

            var userId = GetCurrentUserId();

            ViewBag.IsFavorite =
                userId.HasValue &&
                await _favoriteService.IsFavorite(userId.Value, id);


            return View(product);
        }

        [HttpGet]
        [HttpGet]
        public async Task<IActionResult> ProductList(
            int page = 1,
            string? search = null,
            string sort = "newest")
        {
            const int pageSize = 16;

            var data = await _productService.GetProductPagination(
                page,
                pageSize,
                search,
                sort);

            if (data.TotalPage > 0 && data.Page > data.TotalPage)
            {
                return RedirectToAction(nameof(ProductList), new
                {
                    page = data.TotalPage,
                    search,
                    sort
                });
            }

            ViewBag.CurrentPage = data.Page;
            ViewBag.TotalPages = data.TotalPage;
            ViewBag.Search = search;
            ViewBag.Sort = sort;


            // Favorite Products

            var userId = GetCurrentUserId();

            ViewBag.FavoriteProductIds =
                userId.HasValue
                    ? await _favoriteService.GetFavoriteProductIds(userId.Value)
                    : new HashSet<int>();


            return View(data.Products);
        }

        [HttpGet]
        public async Task<IActionResult> GetProduct(int id)
        {
            if (id <= 0)
                return BadRequest();

            var product =
                await _productService.GetProductById(id);

            if (product == null)
                return NotFound();

            var userId = GetCurrentUserId();

            ViewBag.IsFavorite =
                userId.HasValue &&
                await _favoriteService.IsFavorite(userId.Value, id);

            return PartialView(product);
        }

        [Authorize]
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> AddProductComment(
            [FromBody] AddCommentDto model)
        {
            if (model == null ||
                model.ProductId <= 0 ||
                string.IsNullOrWhiteSpace(model.Text))
            {
                return BadRequest(new
                {
                    res = false,
                    msg = "اطلاعات نامعتبر است."
                });
            }

            var claim =
                User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!int.TryParse(claim, out var userId))
            {
                return Unauthorized(new
                {
                    res = false,
                    msg = "لطفاً ابتدا وارد حساب کاربری شوید."
                });
            }

            var result =
                await _commentService.CreateComment(
                    model.Text,
                    model.ProductId,
                    userId);

            if (!result)
            {
                return BadRequest(new
                {
                    res = false,
                    msg = "ثبت نظر انجام نشد."
                });
            }

            return Ok(new
            {
                res = true,
                msg = "نظر شما با موفقیت ثبت شد."
            });
        }

        private int? GetCurrentUserId()
        {
            if (User.Identity?.IsAuthenticated != true)
                return null;

            var claim =
                User.FindFirstValue(ClaimTypes.NameIdentifier);

            return int.TryParse(claim, out var userId)
                ? userId
                : null;
        }
    }
}