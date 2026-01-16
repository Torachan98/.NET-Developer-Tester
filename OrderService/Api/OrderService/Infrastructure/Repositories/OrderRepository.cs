using OrderService.Domain.Entities;
using OrderService.Infrastructure.Repositories.Base;
using OrderService.Infrastructure.Repositories.UnitOfWork;

namespace OrderService.Infrastructure.Repositories
{
    public class OrderRepository : Repository<OrderEntity>, IOrderRepository
    {
        public OrderRepository(IUnitOfWork unitOfWork) : base(unitOfWork)
        {
        }
    }
}
