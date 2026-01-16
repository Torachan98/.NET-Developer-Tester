using OrderService.Domain.Entities;
using OrderService.Infrastructure.Repositories.Base;

namespace OrderService.Infrastructure.Repositories
{
    public interface IOutboxMessageRepository: IRepository<OutboxMessageEntity>
    {
    }
}
