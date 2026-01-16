using MediatR;
using OrderService.Domain.DTOs;
using OrderService.Domain.Entities;

namespace OrderService.Application.Queries
{
    public record GetOrderQuery(int PageSize, int PageNum, string? CustomerName, string? Email, string? Address, string? OrderId, string? Status) : IRequest<OrderResult>;
    public record GetOrderByIdQuery(Guid id) : IRequest<OrderDTO?>;
    public record OrderResult(List<OrderDTO> Data,int PageNum,int PageSize,int TotalRecords);
}
