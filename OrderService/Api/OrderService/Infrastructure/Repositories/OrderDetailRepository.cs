using OrderService.Domain.Entities;
using OrderService.Infrastructure.Repositories.Base;
using OrderService.Infrastructure.Repositories.UnitOfWork;

namespace OrderService.Infrastructure.Repositories
{
    public class OrderDetailRepository : Repository<OrderDetailEntity>, IOrderDetailRepository
    {
        public OrderDetailRepository(IUnitOfWork unitOfWork) : base(unitOfWork)
        {
        }
    }
}
