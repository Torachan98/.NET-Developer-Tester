
namespace OrderService.Infrastructure.Repositories.UnitOfWork
{
    public class UnitOfWork : IUnitOfWork
    {
        public AppWriteDbContext AppWriteDbContext { get; }
        public AppReadDbContext AppReadDbContext { get; }

        public UnitOfWork(AppWriteDbContext appWriteDbContext, AppReadDbContext appReadDbContext)
        {
            AppWriteDbContext = appWriteDbContext;
            AppReadDbContext = appReadDbContext;
        }

        public Task<int> CommitAsync(CancellationToken cancellationToken = default)
        {
            return AppWriteDbContext.SaveChangesAsync(cancellationToken);
        }

        public void Dispose()
        {
            AppWriteDbContext.Dispose();
            AppReadDbContext.Dispose();
        }

        public void Commit()
        {
            AppWriteDbContext.SaveChanges();
        }

        public async ValueTask DisposeAsync()
        {
            await AppWriteDbContext.DisposeAsync();
            await AppReadDbContext.DisposeAsync();
        }
    }
}
