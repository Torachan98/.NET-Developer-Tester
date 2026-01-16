using AutoMapper;
using MediatR;
using Microsoft.EntityFrameworkCore;
using OrderService.Domain.DTOs;
using OrderService.Infrastructure.Repositories;

namespace OrderService.Application.Queries.Handlers
{
    public class GetProductHandler : IRequestHandler<GetProductQuery, ProductResult>
    {
        private readonly IMapper _mapper;
        private readonly IProductRepository _productRepository;

        public GetProductHandler(IMapper mapper, IProductRepository productRepository)
        {
            _mapper = mapper;
            _productRepository = productRepository;
        }

        public async Task<ProductResult> Handle(GetProductQuery q, CancellationToken cancellationToken)
        {
            var query = _productRepository.Get(s => !s.IsDeleted);

            if (q.PageNum > 0 && q.PageSize > 0)
            {
                query = query.OrderBy(s => s.DateCreated);
                query = query.Skip((q.PageNum - 1) * q.PageSize).Take(q.PageSize);
            }

            var result = await query.ToListAsync(cancellationToken);

            return new ProductResult(_mapper.Map<List<ProductDTO>>(result), q.PageNum, q.PageSize);
        }
    }
}
