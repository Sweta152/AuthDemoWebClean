using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AuthDemoWeb.Controllers;

/// <summary>
/// React components can't access the HttpOnly cookie directly.
/// This endpoint returns the access_token to authenticated React callers.
/// Called once on page load and cached in memory by the React app.
/// </summary>
[Authorize]
[ApiController]
[Route("auth")]
public class TokenController : ControllerBase
{
    [HttpGet("token")]
    public async Task<IActionResult> GetToken()
    {
        var token = await HttpContext.GetTokenAsync("access_token");

        if (string.IsNullOrEmpty(token))
            return Unauthorized(new { error = "No token in session" });

        return Ok(new { token });
    }
}
