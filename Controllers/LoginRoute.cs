using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Mvc;

public class LoginRouteController : Controller
{
    private readonly IConfiguration _configuration;

    public LoginRouteController(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    public IActionResult Index()
    {
        return View();
    }

    // Email based routing (your existing logic)
    [HttpPost]
    public IActionResult ContinueLogin(string email)
    {
        if (string.IsNullOrWhiteSpace(email) || !email.Contains("@"))
        {
            return BadRequest("Invalid email");
        }

        var domain = email.Split('@')[1].ToLower();

        var corporateDomains = _configuration
            .GetSection("CorporateDomains")
            .Get<List<string>>() ?? new List<string>();

        if (corporateDomains.Any(d =>
            d.Equals(domain, StringComparison.OrdinalIgnoreCase)))
        {
            return Challenge(
                new AuthenticationProperties { RedirectUri = "/" },
                "Corporate");
        }

        return Challenge(
            new AuthenticationProperties { RedirectUri = "/" },
            "CIAM");
    }

    // Corporate button
    public IActionResult CorporateLogin()
    {
        return Challenge(
            new AuthenticationProperties { RedirectUri = "/" },
            "Corporate");
    }

    // External button
    public IActionResult ExternalLogin()
    {
        return Challenge(
            new AuthenticationProperties { RedirectUri = "/" },
            "CIAM");
    }

    // Logout
    public async Task<IActionResult> Logout()
    {
        await HttpContext.SignOutAsync("Cookies");

        return Redirect("/");
    }
}