using System.Linq.Expressions;

namespace OrderService.Infrastructure.Repositories.Base
{
    public interface IRepository<T>
    {
        IQueryable<T> Get(Expression<Func<T, bool>> predicate = null, params Expression<Func<T, object>>[] includeProperties);

        T GetSingle(Expression<Func<T, bool>> predicate, params Expression<Func<T, object>>[] includeProperties);

        IQueryable<T> Include(params Expression<Func<T, object>>[] includeProperties);

        T Add(T entity);

        List<T> AddRange(List<T> entities);

        void Update(T entity, params Expression<Func<T, object>>[] changedProperties);

        void Delete(T entity, bool isPhysical = false);

        void DeleteWhere(Expression<Func<T, bool>> predicate, bool isPhysical = false);
    }
}
