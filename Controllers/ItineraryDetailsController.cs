/*
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
namespace AuthDemoWeb.Controllers
{
//[Authorize]
public class ItineraryDetailsController : Controller
{
    public IActionResult Index() => View();

    [AllowAnonymous]
    public IActionResult Error() => View();
}
}
*/

using AuthDemoWeb.Helpers;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Xrm.Sdk;
using Microsoft.Xrm.Sdk.Query;
using System.Linq;
using static Microsoft.EntityFrameworkCore.DbLoggerCategory;
using static System.Runtime.InteropServices.JavaScript.JSType;

namespace AuthDemoWeb.Controllers
{
    // [Authorize]
    public class ItineraryDetailsController : Controller
    {
        private readonly DataverseServiceResolver _resolver;

        public ItineraryDetailsController(DataverseServiceResolver resolver)
        {
            _resolver = resolver;
        }

        public IActionResult Index(string search, string status)
        {
            // 🔗 Connect to Dataverse
            var service = _resolver.Resolve(User);

            // 🔍 Query Dataverse table (Itinerary deatails)
            var query = new QueryExpression("ce_itinerarydetails")
            {
                ColumnSet = new ColumnSet(
        "ce_dateofdeparture",
        "ce_cityofdeparture",
        "ce_cityofarrival",
        "ce_enddate",
        "ce_tourcode",
        "ce_tourname",
        "ce_itinerarytitlenumber",
        "ce_versionno",
        "ce_clientname",
        "ce_clientnameemailid",
        "ce_statusofitineraries"
    )
            };

            var result = service.RetrieveMultiple(query);

            var data = result.Entities.ToList();



            // 🔍 Apply search filter
            if (!string.IsNullOrEmpty(search))
            {
                var keyword = search.Trim().ToLower();

                data = data.Where(x =>
                {
                    var dep = (x.GetAttributeValue<string>("ce_cityofdeparture") ?? "").Trim().ToLower();
                    var arr = (x.GetAttributeValue<string>("ce_cityofarrival") ?? "").Trim().ToLower();
                    var tourC = (x.GetAttributeValue<string>("ce_tourcode") ?? "").Trim().ToLower();
                    var tourN = (x.GetAttributeValue<string>("ce_tourname") ?? "").Trim().ToLower();
                    return dep.Contains(keyword) || arr.Contains(keyword) || tourC.Contains(keyword) || tourN.Contains(keyword);
                }).ToList();
            }

            // Search by Dates
            /*
            if (!string.IsNullOrEmpty(search))
            {
                var keyword1 = search.Trim();

                data = data.Where(x =>
                {
                    var depdate = x.GetAttributeValue<DateTime?>("ce_dateofdeparture");
                    var arrdate = x.GetAttributeValue<DateTime?>("ce_enddate");

                    return (depdate != null && depdate.Value.ToString().Contains(keyword1))
                        || (arrdate != null && arrdate.Value.ToString().Contains(keyword1));
                }).ToList();
            }
            */
            // 🎯 STATUS FILTER (Choice / Option Set)
            if (!string.IsNullOrWhiteSpace(status))
            {
                data = data.Where(x =>
                {
                    var formattedStatus = x.FormattedValues.ContainsKey("ce_statusofitineraries")
                        ? x.FormattedValues["ce_statusofitineraries"]
                        : "";

                    return formattedStatus.Equals(status, StringComparison.OrdinalIgnoreCase);
                }).ToList();
            }
            // 🔁 Keep search value in UI
            ViewBag.CurrentSearch = search;
            ViewBag.CurrentStatus = status;

            // 📤 Send data to view
            return View(data);
        }
      
        [AllowAnonymous]
        public IActionResult Error() => View();
    }
}