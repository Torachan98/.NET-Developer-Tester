namespace OrderService.Domain.Entities
{
    public class InboxMessageEntity: Audit
    {
        public Guid Id { get; set; }
        public string QueueType { get; set; } = string.Empty;
        public string Consumer { get; set; } = string.Empty;
        public string Payload { get; set; } = string.Empty;
        //public bool IsFailed { get; set; }
        public DateTime ReceivedAt { get; set; } = DateTime.UtcNow;
    }
}
