using Microsoft.EntityFrameworkCore;
using OrderService.Domain;
using OrderService.Infrastructure.Repositories.UnitOfWork;
using System.Linq.Expressions;

namespace OrderService.Infrastructure.Repositories.Base
{
    public abstract class Repository<T> : IRepository<T> where T : class, IAudit
    {
        protected IUnitOfWork _unitOfWork;
        protected DbSet<T> _writeSet = null;
        protected DbSet<T> _readSet = null;
        public Repository(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
            _writeSet = _unitOfWork.AppWriteDbContext.Set<T>();
            _readSet = _unitOfWork.AppReadDbContext.Set<T>();
        }

        public IQueryable<T> Get(Expression<Func<T, bool>> predicate, params Expression<Func<T, object>>[] includeProperties)
        {
            var query = _readSet.AsNoTracking();

            includeProperties = includeProperties?.Distinct().ToArray();

            if (includeProperties?.Any() == true)
            {
                foreach (var includeProperty in includeProperties)
                    query = query.Include(includeProperty);
            }

            return predicate == null ? query : query.Where(predicate);
        }

        public T GetSingle(Expression<Func<T, bool>> predicate, params Expression<Func<T, object>>[] includeProperties)
        {
            return Get(predicate, includeProperties).FirstOrDefault();
        }

        public IQueryable<T> Include(params Expression<Func<T, object>>[] includeProperties)
        {
            var query = _readSet.AsNoTracking();
            foreach (var includeProperty in includeProperties)
                query = query.Include(includeProperty);
            return query;
        }

        public T Add(T entity)
        {
            entity = _unitOfWork.AppWriteDbContext.Add(entity).Entity;
            return entity;
        }

        public List<T> AddRange(List<T> entities)
        {
            _unitOfWork.AppWriteDbContext.AddRange(entities);
            return entities;
        }

        public void Update(T entity, params Expression<Func<T, object>>[] changedProperties)
        {
            TryAttach(entity);

            changedProperties = changedProperties?.Distinct().ToArray();

            if (changedProperties?.Any() == true)
            {
                foreach (var property in changedProperties)
                {
                    _unitOfWork.AppWriteDbContext.Entry(entity).Property(property).IsModified = true;
                }
            }
            else
                _unitOfWork.AppWriteDbContext.Entry(entity).State = EntityState.Modified;
        }

        public void Delete(T entity, bool isPhysical = false)
        {
            try
            {
                TryAttach(entity);

                if (!isPhysical)
                {
                    entity.IsDeleted = false;
                    entity.DateModified = DateTime.UtcNow;

                    _unitOfWork.AppWriteDbContext.Entry(entity).Property("IsDeleted").IsModified = true;
                    _unitOfWork.AppWriteDbContext.Entry(entity).Property("DateModified").IsModified = true;
                }
                else
                {
                    _unitOfWork.AppWriteDbContext.Remove(entity);
                }
            }
            catch (Exception)
            {
                RefreshEntity(entity);
                throw;
            }
        }

        public void DeleteWhere(Expression<Func<T, bool>> predicate, bool isPhysical = false)
        {
            var entities = Get(predicate).AsEnumerable();

            foreach (var entity in entities)
                Delete(entity, isPhysical);
        }

        private bool TryAttach(T entity)
        {
            try
            {
                if (_unitOfWork.AppWriteDbContext.Entry(entity).State == EntityState.Detached)
                    _unitOfWork.AppWriteDbContext.Attach(entity);
                return true;
            }
            catch
            {
                return false;
            }
        }

        private void RefreshEntity(T entity)
        {
            _unitOfWork.AppWriteDbContext.Entry(entity).Reload();
            _unitOfWork.AppReadDbContext.Entry(entity).Reload();
        }
    }
}
