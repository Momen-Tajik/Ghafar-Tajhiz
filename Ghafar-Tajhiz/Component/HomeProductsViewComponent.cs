using BusinessLogic.FavoriteServices;
using BusinessLogic.ProductServices;
using Ghafar_Tajhiz.ViewModels;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Ghafar_Tajhiz.Component
{
    public class HomeProductsViewComponent : ViewComponent
    {
        private readonly ProductService _productService;
        private readonly FavoriteService _favoriteService;

        public HomeProductsViewComponent(
            ProductService productService,
            FavoriteService favoriteService)
        {
            _productService = productService;
            _favoriteService = favoriteService;
        }

        public async Task<IViewComponentResult> InvokeAsync()
        {
            var products =
                await _productService.GetProductsWithCategory();


            // Get Current User Favorites

            var favoriteIds = new HashSet<int>();

            var principal = ViewContext.HttpContext.User;

            if (principal.Identity?.IsAuthenticated == true)
            {
                var claim =
                    principal.FindFirstValue(
                        ClaimTypes.NameIdentifier);

                if (int.TryParse(claim, out var userId))
                {
                    favoriteIds =
                        await _favoriteService.GetFavoriteProductIds(userId);
                }
            }


            // Group Products By Category

            var categories = products
                .GroupBy(p => new
                {
                    p.CategoryId,

                    CategoryName =
                        p.Category?.CategoryName ?? "سایر محصولات"
                })
                .OrderBy(g => g.Key.CategoryName)
                .Select(g => new HomeProductCategoryViewModel
                {
                    CategoryId = g.Key.CategoryId,

                    CategoryName = g.Key.CategoryName,

                    Products = g.Select(p => new HomeProductItemViewModel
                    {
                        ProductId = p.ProductId,

                        ProductName = p.ProductName,

                        ImageUrl = p.ImageUrl,

                        Price = p.Price,

                        StockQuantity = p.StockQuantity,

                        IsAvailable = p.IsAvailable,

                        IsFavorite =
                            favoriteIds.Contains(p.ProductId)

                    }).ToList()

                })
                .ToList();


            var viewModel = new HomeProductsViewModel
            {
                Categories = categories
            };


            return View(
                "/Views/Shared/Component/HomeProduct.cshtml",
                viewModel);
        }
    }
}