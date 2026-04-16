/*using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies; // sweta Itinerary
//using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Net.Http.Headers;
using AuthDemoWeb.Helpers;


var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();

builder.Services.AddScoped<DataverseServiceResolver>();

// Add services Sweta
builder.Services.AddRazorPages();  // Razor Pages for itinerary
builder.Services.AddHttpClient();







//builder.Services.AddAuthentication(OpenIdConnectDefaults.AuthenticationScheme)
//    .AddMicrosoftIdentityWebApp(options =>
//    {
//        builder.Configuration.Bind("AzureAd", options);

//        var instance = builder.Configuration["AzureAd:Instance"];
//        var tenantId = builder.Configuration["AzureAd:TenantId"];
//        var policy = builder.Configuration["AzureAd:SignUpSignInPolicyId"];

//        // Correct authority (NO policy in path)
//        options.Authority = $"{instance}{tenantId}/v2.0";

//        // Add policy as query parameter
//        options.Events ??= new OpenIdConnectEvents();
//        options.Events.OnRedirectToIdentityProvider = context =>
//        {
//            context.ProtocolMessage.SetParameter("p", policy);
//            return Task.CompletedTask;
//        };
//    })
//    .EnableTokenAcquisitionToCallDownstreamApi(
//        new[] { "api://b9dbe067-8607-4394-9489-6dd102568695/access_as_user" })
//    .AddInMemoryTokenCaches();

//builder.Services.AddHttpClient();



//builder.Services
//    .AddControllersWithViews()
//    .AddMicrosoftIdentityUI();

//builder.Services.AddAuthentication(OpenIdConnectDefaults.AuthenticationScheme)
//    .AddMicrosoftIdentityWebApp(builder.Configuration.GetSection("AzureAd"))
//    .EnableTokenAcquisitionToCallDownstreamApi(
//        new[] { "api://b9dbe067-8607-4394-9489-6dd102568695/access_as_user" })
//    .AddInMemoryTokenCaches();

//builder.Services.AddHttpClient();




builder.Services.AddAuthentication(options =>
{
    options.DefaultScheme = "Cookies";
})
.AddCookie("Cookies", options =>
{
    options.LoginPath = "/LoginRoute";
    options.AccessDeniedPath = "/LoginRoute";
})

.AddOpenIdConnect("Corporate", options =>
{
    var tenantId = builder.Configuration["CorporateAuth:Tenant"];
    options.Authority = $"https://login.microsoftonline.com/{tenantId}/v2.0";

    options.ClientId = builder.Configuration["CorporateAuth:ClientId"];
    options.ClientSecret = builder.Configuration["CorporateAuth:ClientSecret"];

    options.CallbackPath = "/signin-corporate";

    options.ResponseType = "code";
    options.SaveTokens = true;

    options.Scope.Add("openid");
    options.Scope.Add("profile");
    options.Scope.Add("email");
    options.Scope.Add("api://df4a5daa-57b4-4adf-90dd-629a4a383ab4/access_as_user");

   

    // allow tokens from any tenant using the organizations endpoint
    options.TokenValidationParameters.ValidateIssuer = false;
})

.AddOpenIdConnect("CIAM", options =>
{
    var tenantId = builder.Configuration["CiamAuth:TenantId"];
    var policy = builder.Configuration["CiamAuth:SignUpSignInPolicyId"];

    options.Authority =
        $"https://classicescape.ciamlogin.com/{tenantId}/v2.0";

    options.MetadataAddress =
        $"https://classicescape.ciamlogin.com/{tenantId}/v2.0/.well-known/openid-configuration?p={policy}";

    options.ClientId = builder.Configuration["CiamAuth:ClientId"];
    options.ClientSecret = builder.Configuration["CiamAuth:ClientSecret"];
    options.CallbackPath = "/signin-oidc";

    options.ResponseType = "code";
    options.SaveTokens = true;

    options.Scope.Add("openid");
    options.Scope.Add("profile");
    options.Scope.Add("email");
    options.Scope.Add("api://878d8136-1366-4e59-8148-f63b4170841a/access_as_user");
});
builder.Services.AddAuthorization();

//builder.Services.AddAuthorization(); //Sweta 

//var app = builder.Build();

//builder.Services
//    .AddTokenAcquisition()
//    .AddInMemoryTokenCaches();
builder.Services.AddHttpClient();
var app = builder.Build();

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.
    app.UseHsts();
}


app.MapGet("/Logout", async context =>
{
    await context.SignOutAsync("Cookies");

    context.Response.Redirect("/");
});



// Middleware Sweta
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Error");
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseStaticFiles();
app.UseRouting();

app.UseAuthentication();
app.UseAuthorization();

// Razor Pages mapping
app.MapRazorPages();

// Simple logout page
//app.MapGet("/Logout", async context =>
//{
 //   await context.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
//    context.Response.Redirect("/");
//});


app.UseHttpsRedirection();
app.UseRouting();
app.UseAuthentication();
app.UseAuthorization();


app.MapStaticAssets();
app.MapControllers();
app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}")
    .WithStaticAssets();


app.Run();*/

using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using AuthDemoWeb.Helpers;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllersWithViews();
builder.Services.AddRazorPages();
builder.Services.AddHttpClient();

builder.Services.AddScoped<DataverseServiceResolver>();

builder.Services.AddAuthentication(options =>
{
    options.DefaultScheme = "Cookies";
})
.AddCookie("Cookies", options =>
{
    options.LoginPath = "/LoginRoute";
    options.AccessDeniedPath = "/LoginRoute";
})
.AddOpenIdConnect("Corporate", options =>
{
    var tenantId = builder.Configuration["CorporateAuth:Tenant"];
    options.Authority = $"https://login.microsoftonline.com/{tenantId}/v2.0";

    options.ClientId = builder.Configuration["CorporateAuth:ClientId"];
    options.ClientSecret = builder.Configuration["CorporateAuth:ClientSecret"];

    options.CallbackPath = "/signin-corporate";
    options.ResponseType = "code";
    options.SaveTokens = true;

    options.Scope.Add("openid");
    options.Scope.Add("profile");
    options.Scope.Add("email");
})
.AddOpenIdConnect("CIAM", options =>
{
    var tenantId = builder.Configuration["CiamAuth:TenantId"];
    var policy = builder.Configuration["CiamAuth:SignUpSignInPolicyId"];

    options.Authority =
        $"https://classicescape.ciamlogin.com/{tenantId}/v2.0";

    options.MetadataAddress =
        $"https://classicescape.ciamlogin.com/{tenantId}/v2.0/.well-known/openid-configuration?p={policy}";

    options.ClientId = builder.Configuration["CiamAuth:ClientId"];
    options.ClientSecret = builder.Configuration["CiamAuth:ClientSecret"];

    options.CallbackPath = "/signin-oidc";
    options.ResponseType = "code";
    options.SaveTokens = true;

    options.Scope.Add("openid");
    options.Scope.Add("profile");
    options.Scope.Add("email");
});

builder.Services.AddAuthorization();

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseStaticFiles();

app.UseRouting();

app.UseAuthentication();
app.UseAuthorization();

app.MapRazorPages();
app.MapControllers();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");

app.MapGet("/Logout", async context =>
{
    await context.SignOutAsync("Cookies");
    context.Response.Redirect("/");
});

app.Run();
