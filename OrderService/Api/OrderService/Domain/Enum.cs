namespace OrderService.Domain
{
    public static class QueueTypes
    {
        // Order
        public const string OrderCreate = "order.create";
        public const string OrderUpdate = "order.update";
        public const string OrderDelete = "order.delete";

        // Product
        public const string ProductCreate = "product.create";
        public const string ProductUpdate = "product.update";
        public const string ProductDelete = "product.delete";

        //DeadLetter
        public const string OrderServiceDeadLetter = "serviceOrder.dlx";


    }
}
