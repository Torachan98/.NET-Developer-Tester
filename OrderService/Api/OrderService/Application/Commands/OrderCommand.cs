using MediatR;
using OrderService.Domain.DTOs;
using OrderService.Domain.Entities;

namespace OrderService.Application.Commands
{
    public record CreateOrderCommand(string CustomerName, string Address, string Email, string PhoneNumber, List<OrderDetail> OrderDetails): IRequest<OrderDTO>;
    public record UpdateOrderCommmand(OrderDTO Order) : IRequest<OrderDTO?>;
    public record UpdateOrderDetailCommmand(List<OrderDetailDTO> OrderDetails) : IRequest<List<OrderDetailDTO>>;
    public record DeleteOrderCommand(Guid OrderId) : IRequest<DeleteOrderResult>;
    public record DeleteOrderResult(bool Status, Guid? id);
    public record OrderDetail(int Quantity, Guid ProductId, decimal Discount, string Status = "Received");
    public record OrderCreatedEvent (OrderEntity Order);
    public record OrderUpdateEvent(OrderEntity Order);
    public record OrderDeleteEvent(OrderEntity Order);
    public record OrderEventWrapper(string MessageId, OrderEntity Order);
    public record ItemOrderDelete(Guid OrderId, Guid[] orderDetailIds);
    public record OrderDeleteEventWrapper(string MessageId, ItemOrderDelete Order);
}
