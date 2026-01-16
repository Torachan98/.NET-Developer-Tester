using MediatR;
using Microsoft.AspNetCore.Mvc;
using OrderService.Application.Commands;
using OrderService.Application.Queries;
using OrderService.Infrastructure.Attributes;

namespace OrderService.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ProductController : ControllerBase
    {
        private readonly IMediator _mediator;

        public ProductController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet]
        [Microsoft.AspNetCore.Authorization.AllowAnonymous]
        public async Task<IActionResult> GetProducts([FromQuery] GetProductQuery query)
        {
            return Ok(await _mediator.Send(query));
        }

        [HttpPost]
        [Authorize("Administrator")]
        public async Task<IActionResult> CreateProduct([FromBody] CreateProductCommand createProductCommand)
        {
            var result = await _mediator.Send(createProductCommand);
            return Ok(new { status = StatusCodes.Status200OK, result = result });
        }


        //Not implement method update

        [HttpDelete]
        [Authorize("Administrator")]
        public async Task<IActionResult> DeleteProduct([FromQuery] DeleteProductCommand deleteProductCommand)
        {
            var result = await _mediator.Send(deleteProductCommand);
            return Ok(new { status = StatusCodes.Status200OK, result = result });
        }
    }
}
