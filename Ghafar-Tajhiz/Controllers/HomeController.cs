using BusinessLogic.ProductServices;
using Ghafar_Tajhiz.Models;
using Microsoft.AspNetCore.Mvc;
using System.Diagnostics;

namespace Ghafar_Tajhiz.Controllers
{
    public class HomeController : Controller
    {
        private readonly ILogger<HomeController> _logger;
        private readonly ProductService _productService;

        public HomeController(
            ILogger<HomeController> logger,
            ProductService productService)
        {
            _logger = logger;
            _productService = productService;
        }

        [HttpGet]
        public async Task<IActionResult> Index()
        {
            var products = await _productService.GetProductsWithCategory();

            return View(products);
        }

        [HttpGet]
        public IActionResult AboutUs()
        {
            return View();
        }

        [HttpGet]
        public IActionResult ContactUs()
        {
            return View();
        }

        // Redirect old URL to the new page
        [HttpGet]
        public IActionResult Support()
        {
            return RedirectToActionPermanent(nameof(ContactUs));
        }

        [ResponseCache(
            Duration = 0,
            Location = ResponseCacheLocation.None,
            NoStore = true)]
        public IActionResult Error()
        {
            return View(new ErrorViewModel
            {
                RequestId =
                    Activity.Current?.Id ??
                    HttpContext.TraceIdentifier
            });
        }
    }
}