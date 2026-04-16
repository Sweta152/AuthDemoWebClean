using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AuthDemoWeb.Controllers;

[Authorize]
public class BookingFormController : Controller
{
    private readonly IConfiguration _config;
    public BookingFormController(IConfiguration config) => _config = config;

    public IActionResult Index()
    {
        ViewData["Title"] = "Book a Journey";
        ViewData["ApiBase"] = _config["ApiSettings:BaseUrl"] ?? "https://localhost:7131";
        return View();
    }
}
