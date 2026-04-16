using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
namespace AuthDemoWeb.Controllers;

[Authorize]
public class TravellersController : Controller
{
    public IActionResult Index()
    {
        ViewData["Title"] = "Travellers";
        return View();
    }
}