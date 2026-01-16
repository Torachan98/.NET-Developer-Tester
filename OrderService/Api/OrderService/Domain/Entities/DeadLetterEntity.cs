namespace OrderService.Domain.Entities
{
    public class DeadLetterEntity : Audit
    {
        public Guid Id { get; set; }
        public string EventType { get; set; } = string.Empty;
        public string QueueType { get; set; } = string.Empty;
        public string Payload { get; set; } = string.Empty;
        public string ReasonFailed { get; set; } = string.Empty;
    }
}
