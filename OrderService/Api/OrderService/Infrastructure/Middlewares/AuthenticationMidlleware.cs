namespace OrderService.Infrastructure.Middlewares
{
    public record UserToken(string UserId,string Email,string Roles, bool Status);
    public class AuthenticationMiddleware
    {
        private readonly ILogger _logger;
        private readonly RequestDelegate _next;
        private readonly IdentityCore.Services.Identity.IdentityClient _identityClient;

        public AuthenticationMiddleware(RequestDelegate next, ILogger<GlobalHandlerMiddleware> logger, IdentityCore.Services.Identity.IdentityClient identityClient)
        {
            _logger = logger;
            _next = next;
            _identityClient = identityClient;
        }


        public async Task Invoke(HttpContext context)
        {
            var token = context.Request.Headers["Authorization"].FirstOrDefault()?.Split(" ").Last();
            if (token != null)
            {
                var result = await _identityClient.GetUserInfoAsync(new IdentityCore.Services.UserInfoRequest { AccessToken = token });
                if(result != null)
                {
                    context.Items["User"] = result;
                }
                else
                {
                    context.Items["User"] = null;
                }
            }

            await _next(context);
        }
    }
}
