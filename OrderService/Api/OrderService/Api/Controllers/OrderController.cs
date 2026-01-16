using MediatR;
using Microsoft.AspNetCore.Mvc;
using OrderService.Application.Commands;
using OrderService.Application.Queries;
using OrderService.Infrastructure.Attributes;

namespace OrderService.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class OrderController : ControllerBase
    {
        private readonly IMediator _mediator;

        public OrderController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet]
        public async Task<IActionResult> GetOrders([FromQuery] GetOrderQuery query)
        {
            return Ok(await _mediator.Send(query));
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetOrderById([FromRoute] GetOrderByIdQuery query)
        {
            return Ok(await _mediator.Send(query));
        }

        [HttpPost]
        public async Task<IActionResult> CreateOrder([FromBody] CreateOrderCommand command)
        {
            return Ok(await _mediator.Send(command));
        }

        [HttpPut]
        [Authorize("Administrator")]
        public async Task<IActionResult> UpdateOrder([FromBody] UpdateOrderCommmand command)
        {
            return Ok(await _mediator.Send(command));
        }

        [HttpDelete]
        [Authorize("Administrator")]
        public async Task<IActionResult> CancelOrder([FromQuery] DeleteOrderCommand command)
        {
            return Ok(await _mediator.Send(command));
        }
    }
}
