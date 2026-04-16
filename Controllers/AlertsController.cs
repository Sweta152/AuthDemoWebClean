using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
namespace AuthDemoWeb.Controllers;

[Authorize]
public class AlertsController : Controller
{
    public IActionResult Index()
    {
        var isCiam = User.FindFirst("iss")?.Value
            ?.Contains("ciamlogin.com", StringComparison.OrdinalIgnoreCase) == true;
        if (isCiam) return RedirectToAction("Index", "Home");
        ViewData["Title"] = "Alerts";
        return View();
    }
}  