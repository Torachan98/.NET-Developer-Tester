using Microsoft.AspNetCore.Mvc;


namespace OrderService.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class HomeController : ControllerBase
    {
        public HomeController()
        {

        }

        [HttpGet]
        public string Get() => "Order Service Is Running";
    }
}
