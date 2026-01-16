using OrderService.Domain.Entities;
using OrderService.Infrastructure.Repositories.Base;
using OrderService.Infrastructure.Repositories.UnitOfWork;

namespace OrderService.Infrastructure.Repositories
{
    public class OutboxMessageRepository : Repository<OutboxMessageEntity>, IOutboxMessageRepository
    {
        public OutboxMessageRepository(IUnitOfWork unitOfWork) : base(unitOfWork)
        {
        }
    }
}
