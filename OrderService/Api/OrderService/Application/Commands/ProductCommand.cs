using MediatR;
using OrderService.Domain.Entities;

namespace OrderService.Application.Commands
{
    public record CreateProductCommand(string ProductId, string Name, decimal Price, string Description) : IRequest<Guid>;
    public record DeleteProductCommand(string ProductId) : IRequest<Guid>;
    public record CreateProductEvent(ProductEntity Product);
    public record DeleteProductEvent(string MessageId, string ProductId);
    public record ProductEventWrapper(string MessageId, ProductEntity Product);
}
