using Microsoft.EntityFrameworkCore;
using OrderService.Domain.Entities;

namespace OrderService.Infrastructure
{
    public class AppWriteDbContext : DbContext
    {
        public AppWriteDbContext(DbContextOptions<AppWriteDbContext> opts) : base(opts) {}

        public DbSet<OrderEntity> Orders => Set<OrderEntity>();
        public DbSet<ProductEntity> Products => Set<ProductEntity>();
        public DbSet<OrderDetailEntity> OrderDetails => Set<OrderDetailEntity>();
        public DbSet<OutboxMessageEntity> OutboxMessages => Set<OutboxMessageEntity>();
        public DbSet<InboxMessageEntity> InboxMessages => Set<InboxMessageEntity>();
        public DbSet<DeadLetterEntity> DeadLetters => Set<DeadLetterEntity>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<OrderDetailEntity>()
                .HasOne(od => od.Order)
                .WithMany(o => o.OrderDetails)
                .HasForeignKey(od => od.OrderId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<OrderDetailEntity>()
                .HasOne(od => od.Product)
                .WithMany(p => p.OrderDetails)
                .HasForeignKey(od => od.ProductId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<OrderDetailEntity>()
                .Property(x => x.Discount)
                .HasColumnType("decimal(19,4)");

            modelBuilder.Entity<OrderDetailEntity>()
                .Property(x => x.Price)
                .HasColumnType("decimal(19,4)");

            modelBuilder.Entity<OrderDetailEntity>()
                .Property(x => x.Tax)
                .HasColumnType("decimal(19,4)");

            modelBuilder.Entity<OrderDetailEntity>()
                .Property(x => x.PriceTotal)
                .HasColumnType("decimal(19,4)");

            modelBuilder.Entity<ProductEntity>()
                .Property(x => x.Price)
                .HasColumnType("decimal(19,4)");

            modelBuilder.Entity<OrderEntity>()
                .Property(x => x.TotalDiscount)
                .HasColumnType("decimal(19,4)");

            modelBuilder.Entity<OrderEntity>()
                .Property(x => x.TotalTax)
                .HasColumnType("decimal(19,4)");

            modelBuilder.Entity<OrderEntity>()
                .Property(x => x.TotalNet)
                .HasColumnType("decimal(19,4)");

            modelBuilder.Entity<OrderEntity>()
                .Property(x => x.TotalGross)
                .HasColumnType("decimal(19,4)");
        }
    }
}
