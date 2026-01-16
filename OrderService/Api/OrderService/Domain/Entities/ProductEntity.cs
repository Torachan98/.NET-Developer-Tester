namespace OrderService.Domain.Entities
{
    public class ProductEntity: Audit
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = "";
        public decimal Price { get; set; }
        public string Description { get; set; } = "";

        public virtual ICollection<OrderDetailEntity>? OrderDetails { get; set; }
    }
}
