using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AuthDemoWeb.Controllers;

[Authorize]
public class AdminController : Controller
{
    public IActionResult Index()
    {
        var isCiam = User.FindFirst("iss")?.Value?.Contains("ciamlogin") == true;

        if (isCiam)
            return RedirectToAction("Index", "Home");

        return View();
    }
}