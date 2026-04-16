//using Microsoft.AspNetCore.Authorization;
//using Microsoft.AspNetCore.Mvc;
//using Microsoft.Identity.Web;
//using System.Net.Http.Headers;

//[Authorize]
//public class SecureController : Controller
//{
//    private readonly IHttpClientFactory _factory;
//    private readonly ITokenAcquisition _tokenAcquisition;

//    public SecureController(
//        IHttpClientFactory factory,
//        ITokenAcquisition tokenAcquisition)
//    {
//        _factory = factory;
//        _tokenAcquisition = tokenAcquisition;
//    }

//    public IActionResult Index()
//    {
//        return View();
//    }

//    public async Task<IActionResult> CallApi()
//    {
//        try
//        {
//            string scope;
//            string scheme;

//            var issuer = User.FindFirst("iss")?.Value;

//            if (issuer != null && issuer.Contains("ciamlogin"))
//            {
//                scope = "api://878d8136-1366-4e59-8148-f63b4170841a/access_as_user";
//                scheme = "CIAM";
//            }
//            else
//            {
//                scope = "api://df4a5daa-57b4-4adf-90dd-629a4a383ab4/access_as_user";
//                scheme = "Corporate";
//            }

//            var token = await _tokenAcquisition.GetAccessTokenForUserAsync(
//                new[] { scope },
//                authenticationScheme: scheme);

//            var client = _factory.CreateClient();

//            var request = new HttpRequestMessage(
//                HttpMethod.Get,
//                "https://localhost:7131/api/test");

//            request.Headers.Authorization =
//                new AuthenticationHeaderValue("Bearer", token);

//            var response = await client.SendAsync(request);

//            ViewBag.ApiResponse =
//                await response.Content.ReadAsStringAsync();

//            return View();
//        }
//        catch (Exception ex)
//        {
//            ViewBag.ApiResponse = ex.Message;
//            return View();
//        }
//    }
//}

using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Net.Http.Headers;

[Authorize]
public class SecureController : Controller
{
    private readonly IHttpClientFactory _factory;

    public SecureController(IHttpClientFactory factory)
    {
        _factory = factory;
    }

    public IActionResult Index() => View();

    /*public async Task<IActionResult> CallApi()
    {
        try
        {
            // Token is already in the cookie from login — no ITokenAcquisition needed.
            // SaveTokens = true stored it there when the user logged in.
            var token = await HttpContext.GetTokenAsync("access_token");

            if (string.IsNullOrEmpty(token))
            {
                ViewBag.ApiResponse = "No access_token found in cookie. " +
                    "Make sure the API scope is in options.Scope during login.";
                return View();
            }

            var client = _factory.CreateClient();
            var request = new HttpRequestMessage(
                HttpMethod.Get,
                "https://localhost:7131/api/test/debug");

            request.Headers.Authorization =
                new AuthenticationHeaderValue("Bearer", token);

            var response = await client.SendAsync(request);
            ViewBag.ApiResponse = await response.Content.ReadAsStringAsync();
        }
        catch (Exception ex)
        {
            ViewBag.ApiResponse = $"Exception: {ex.Message}";
        }

        return View();
    }*/
    public async Task<IActionResult> CallApi()
    {
        var token = await HttpContext.GetTokenAsync("access_token");

        if (string.IsNullOrEmpty(token))
        {
            ViewBag.ApiResponse = "EMPTY — no token in cookie";
            return View();
        }

        try
        {
            var client = _factory.CreateClient();
            var request = new HttpRequestMessage(
    HttpMethod.Get,
    "https://localhost:7131/api/test/debug");

            request.Headers.Authorization =
                new AuthenticationHeaderValue("Bearer", token);

            var response = await client.SendAsync(request);

            ViewBag.ApiResponse = $"HTTP {(int)response.StatusCode}\n\n" +
                                  await response.Content.ReadAsStringAsync();
        }
        catch (Exception ex)
        {
            ViewBag.ApiResponse = $"Exception: {ex.Message}";
        }

        return View();
    }

    public async Task<IActionResult> Contacts()
    {
        try
        {
            var token = await HttpContext.GetTokenAsync("access_token");

            var client = _factory.CreateClient();
            var request = new HttpRequestMessage(
                HttpMethod.Get,
                "https://localhost:7131/api/data/contact");

            request.Headers.Authorization =
                new AuthenticationHeaderValue("Bearer", token);

            var response = await client.SendAsync(request);
            var json = await response.Content.ReadAsStringAsync();

            ViewBag.Contacts = json;
            ViewBag.Status = (int)response.StatusCode;
        }
        catch (Exception ex)
        {
            ViewBag.Contacts = $"Error: {ex.Message}";
            ViewBag.Status = 0;
        }

        return View();
    }
}