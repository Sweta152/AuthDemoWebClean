using Microsoft.PowerPlatform.Dataverse.Client;
using Microsoft.Extensions.Configuration;
using System.Security.Claims;

namespace AuthDemoWeb.Helpers
{
    public class DataverseServiceResolver
    {
        private readonly IConfiguration _config;

        public DataverseServiceResolver(IConfiguration config)
        {
            _config = config;
        }

        public ServiceClient Resolve(ClaimsPrincipal user)
        {
            var section = _config.GetSection("DataverseAppUser");

            var url = section["Url"];
            var clientId = section["ClientId"];
            var clientSecret = section["ClientSecret"];
            var tenantId = section["TenantId"];

            var connectionString =
                $"AuthType=ClientSecret;" +
                $"Url={url};" +
                $"ClientId={clientId};" +
                $"ClientSecret={clientSecret};" +
                $"TenantId={tenantId};";

            var service = new ServiceClient(connectionString);

            if (!service.IsReady)
                throw new Exception(service.LastError);

            return service;
        }
    }
}