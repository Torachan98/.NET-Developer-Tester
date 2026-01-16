using OrderService.Domain.Entities;
using OrderService.Infrastructure.Repositories.Base;
using OrderService.Infrastructure.Repositories.UnitOfWork;

namespace OrderService.Infrastructure.Repositories
{
    public class InboxMessageRepository : Repository<InboxMessageEntity>, IInboxMessageRepository
    {
        public InboxMessageRepository(IUnitOfWork unitOfWork) : base(unitOfWork)
        {
        }
    }
}
