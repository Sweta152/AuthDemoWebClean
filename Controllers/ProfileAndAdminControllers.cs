// ProfileController.cs
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AuthDemoWeb.Controllers;

[Authorize]
public class ProfileController : Controller
{
    public IActionResult Index() => View();
}


// AdminController.cs
// (put in a separate file in your project)
//
// using Microsoft.AspNetCore.Authorization;
// using Microsoft.AspNetCore.Mvc;
//
// namespace AuthDemoWeb.Controllers;
//
// [Authorize]
// public class AdminController : Controller
// {
//     public IActionResult Index()
//     {
//         // Block CIAM users
//         var isCiam = User.FindFirst("iss")?.Value?.Contains("ciamlogin") == true;
//         if (isCiam) return Forbid();
//         return View();
//     }
// }
