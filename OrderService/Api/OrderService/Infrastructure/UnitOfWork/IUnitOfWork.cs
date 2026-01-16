namespace OrderService.Infrastructure.Repositories.UnitOfWork
{
    public interface IUnitOfWork: IDisposable, IAsyncDisposable
    {
        AppWriteDbContext AppWriteDbContext { get; }
        AppReadDbContext AppReadDbContext { get; }
        void Commit();
        Task<int> CommitAsync(CancellationToken cancellationToken = default);
    }
}
