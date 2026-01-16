namespace OrderService.Domain.Entities
{
    public class OutboxMessageEntity: Audit
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public string QueueType { get; set; } = string.Empty;
        public string EventType { get; set; } = string.Empty;
        public string Payload { get; set; } = string.Empty;
        public DateTime OccurredAt { get; set; } = DateTime.UtcNow;
        public bool Published { get; set; } = false;
        public DateTime? PublishedAt { get; set; }
        public int Attempts { get; set; } = 0;
    }
}
