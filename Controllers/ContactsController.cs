// ContactsController.cs
// React handles ALL data fetching, pagination, search, create, edit, delete.
// This controller only needs to serve the view shell.

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AuthDemoWeb.Controllers;

[Authorize]
public class ContactsController : Controller
{
    // GET /Contacts — serves the React shell, React loads the data
    public IActionResult Index() => View();
}
