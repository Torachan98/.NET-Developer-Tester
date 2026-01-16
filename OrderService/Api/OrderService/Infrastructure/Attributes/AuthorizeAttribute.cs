using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.AspNetCore.Mvc;
using IdentityCore.Services;

namespace OrderService.Infrastructure.Attributes
{
    [AttributeUsage(AttributeTargets.Class | AttributeTargets.Method)]
    public class AuthorizeAttribute : Attribute, IAuthorizationFilter
    {
        private readonly string _roleRequirement;

        public AuthorizeAttribute()
        {
            _roleRequirement = "";
        }
        public AuthorizeAttribute(string roleRequirement)
        {
            _roleRequirement = roleRequirement;
        }

        public void OnAuthorization(AuthorizationFilterContext context)
        {
            var account = context.HttpContext.Items["User"] as UserInfoResponse;

            if (account == null)
            {
                context.Result = new UnauthorizedResult();
            }
            else
            {
                if (!string.IsNullOrEmpty(_roleRequirement))
                {
                    var isValid = account.Roles.Contains(_roleRequirement);
                    if (!isValid)
                    {
                        context.Result = new UnauthorizedResult();
                    }
                }
            }         
        }
    }
}
