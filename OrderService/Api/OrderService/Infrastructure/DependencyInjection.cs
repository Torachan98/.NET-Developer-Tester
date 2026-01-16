using MediatR;
using Microsoft.EntityFrameworkCore;
using OrderService.Infrastructure.Repositories.UnitOfWork;
using RabbitMQ.Client;
using System.Reflection;

namespace OrderService.Infrastructure
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddInfrastructure(this IServiceCollection services, string connectionStringWriteDb, string connectStringReadDb)
        {
            services.AddDbContext<AppWriteDbContext>(options => options.UseSqlServer(connectionStringWriteDb));

            services.AddDbContext<AppReadDbContext>(options => options.UseSqlServer(connectStringReadDb));

            return services;
        }

        public static IServiceCollection AddApplication(this IServiceCollection services)
        {
            services.AddMediatR(typeof(DependencyInjection).Assembly);
            services.AddAutoMapper(cfg =>
            {
                cfg.AddProfile(new MappingProfile());
            });
            services.AddScoped<IUnitOfWork, UnitOfWork>();

            return services;
        }

        public static IServiceCollection AddRepositoties(this IServiceCollection services) 
        {
            var assembly = Assembly.GetExecutingAssembly();

            var types = assembly.GetTypes()
                .Where(t => t.IsClass && !t.IsAbstract && t.Name.EndsWith("Repository"))
                .ToList();

            foreach (var _implement in types)
            {
                var interfaces = _implement.GetInterfaces()
                    .Where(i => i.Name.EndsWith("Repository"))
                    .ToList();

                foreach (var _interface in interfaces)
                {
                    services.AddScoped(_interface, _implement);
                }
            }

            return services;
        }

        public static IServiceCollection AddRabbitMQ(this IServiceCollection services, IConfiguration config)
        {
            services.AddSingleton<RabbitMqConnectionProvider>();
            services.AddSingleton<IRabbitPublisher, RabbitPublisher>();

            return services;
        }
    }
}
