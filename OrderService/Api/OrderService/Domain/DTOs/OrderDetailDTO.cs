namespace OrderService.Domain.DTOs
{
    public class OrderDetailDTO
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public Guid OrderId { get; set; }
        public Guid ProductId { get; set; }
        public int Quantity { get; set; }
        public decimal Price { get; set; }
        public decimal Tax { get; set; }
        public decimal PriceTotal { get; set; }
        public decimal Discount { get; set; }
        public string Status { get; set; } = "Draft";

        public ProductDTO? Product { get; set; }
        public OrderDTO? Order { get; set; }
    }
}
