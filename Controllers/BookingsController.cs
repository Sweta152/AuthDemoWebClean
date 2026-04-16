using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AuthDemoWeb.Controllers;

[Authorize]
public class BookingsController : Controller
{
    public IActionResult Index()
    {
        ViewData["Title"] = "Bookings";
        return View();
    }
}
