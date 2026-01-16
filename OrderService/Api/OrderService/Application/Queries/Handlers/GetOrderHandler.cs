using AutoMapper;
using Azure.Core;
using MediatR;
using Microsoft.EntityFrameworkCore;
using OrderService.Domain.DTOs;
using OrderService.Infrastructure.Repositories;

namespace OrderService.Application.Queries.Handlers
{
    public class GetOrderHandler : IRequestHandler<GetOrderQuery, OrderResult>
    {
        private readonly IMapper _mapper;
        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly IOrderRepository _orderRepository;

        public GetOrderHandler(IMapper mapper, IHttpContextAccessor httpContextAccessor, IOrderRepository orderRepository)
        {
            _mapper = mapper;
            _httpContextAccessor = httpContextAccessor;
            _orderRepository = orderRepository;
        }

        public async Task<OrderResult> Handle(GetOrderQuery q, CancellationToken cancellationToken)
        {
            var query = _orderRepository.Get(s => !s.IsDeleted);
            var userAuthorize = _httpContextAccessor.HttpContext!.Items["User"] as IdentityCore.Services.UserInfoResponse;

            if (userAuthorize != null)
            {
                if (userAuthorize.Roles.Contains("Guest"))
                {
                    query = query.Where(s => s.UserId == Guid.Parse(userAuthorize.UserId));
                }
            }

            if (!string.IsNullOrEmpty(q.OrderId))
            {
                query = query.Where(s => s.Id.ToString().Contains(q.OrderId));
            }

            if (!string.IsNullOrEmpty(q.CustomerName))
            {
                query = query.Where(s => s.CustomerName.ToLower().Contains(q.CustomerName.ToLower()));
            }

            if (!string.IsNullOrEmpty(q.Email))
            {
                query = query.Where(s => s.Email.ToLower().Contains(q.Email.ToLower()));
            }

            if (!string.IsNullOrEmpty(q.Address))
            {
                query = query.Where(s => s.Address.ToLower().Contains(q.Address.ToLower()));
            }

            if (!string.IsNullOrEmpty(q.Status))
            {
                query = query.Where(s => s.Status.ToLower().Contains(q.Status.ToLower()));
            }

            int totalRecord = query.Count();

            if (q.PageNum > 0 && q.PageSize > 0)
            {
                query = query.OrderBy(s => s.DateCreated);
                query = query.Skip((q.PageNum - 1) * q.PageSize).Take(q.PageSize);
            }

            var result = await query
                                .Include(s => s.OrderDetails)
                                .ThenInclude(r => r.Product)
                                .ToListAsync(cancellationToken);

            return new OrderResult(_mapper.Map<List<OrderDTO>>(result), q.PageNum, q.PageSize, totalRecord);
        }
    }
}
