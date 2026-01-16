using AutoMapper;
using MediatR;
using Microsoft.EntityFrameworkCore;
using OrderService.Domain.DTOs;
using OrderService.Infrastructure.Repositories;

namespace OrderService.Application.Queries.Handlers
{
    public class GetOrderByIdHandler : IRequestHandler<GetOrderByIdQuery, OrderDTO?>
    {
        private readonly IMapper _mapper;
        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly IOrderRepository _orderRepository;
        public GetOrderByIdHandler(IMapper mapper, IHttpContextAccessor httpContextAccessor, IOrderRepository orderRepository)
        {
            _mapper = mapper;
            _httpContextAccessor = httpContextAccessor;
            _orderRepository = orderRepository;
        }

        public async Task<OrderDTO?> Handle(GetOrderByIdQuery request, CancellationToken cancellationToken)
        {
            var userAuthorize = _httpContextAccessor.HttpContext!.Items["User"] as IdentityCore.Services.UserInfoResponse;
            var orderQuery = _orderRepository.Get(s => s.Id == request.id);

            if (userAuthorize != null) 
            {
                if (userAuthorize.Roles.Any(s => s.ToString() == "Guest"))
                {
                    orderQuery.Where(s => s.UserId == Guid.Parse(userAuthorize.UserId));
                }
            }

            var orderEntity = await orderQuery
                .Include(od => od.OrderDetails)
                .ThenInclude(p => p.Product)
                .FirstOrDefaultAsync();

            if(orderEntity == null)
            {
                return null;
            }

            return _mapper.Map<OrderDTO>(orderEntity);
        }
    }
}
