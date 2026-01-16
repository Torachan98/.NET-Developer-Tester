using MediatR;
using OrderService.Domain.DTOs;

namespace OrderService.Application.Queries
{
    public record GetProductQuery(int PageSize, int PageNum, string? Name) : IRequest<ProductResult>;
    public record ProductResult(List<ProductDTO> Data,int PageNum, int PageSize);
}
