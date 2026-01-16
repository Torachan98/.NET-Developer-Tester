
using Microsoft.EntityFrameworkCore;

namespace OrderService.Infrastructure.BackgroundServices
{
    public class OutboxPublisher : BackgroundService
    {
        private readonly IServiceScopeFactory _scopeFactory;
        private readonly IRabbitPublisher _publisher;

        public OutboxPublisher(IServiceScopeFactory scopeFactory, IRabbitPublisher publisher)
        {
            _scopeFactory = scopeFactory;
            _publisher = publisher;
        }

        protected override async Task ExecuteAsync(CancellationToken token)
        {
            while (!token.IsCancellationRequested)
            {
                using var scope = _scopeFactory.CreateScope();
                var dbWrite = scope.ServiceProvider.GetRequiredService<AppWriteDbContext>();

                var pendingMessageWrite = await dbWrite.OutboxMessages
                                      .Where(x => !x.Published && !x.IsDeleted)
                                      .OrderBy(x => x.OccurredAt)
                                      .Take(50)
                                      .ToListAsync(token);

                foreach (var msg in pendingMessageWrite)
                {
                    try
                    {
                        await _publisher.PublishAsync(msg.QueueType, msg.Payload, string.Empty);

                        //msg.Published = true;
                        //msg.PublishedAt = DateTime.UtcNow;
                        //msg.OccurredAt = DateTime.UtcNow;
                        //dbWrite.OutboxMessages.Update(msg);
                    }
                    catch
                    {
                        msg.Attempts++;
                        msg.DateModified = DateTime.UtcNow;
                        msg.OccurredAt = DateTime.UtcNow;
                        dbWrite.OutboxMessages.Update(msg);
                    }
                }

                await dbWrite.SaveChangesAsync(token);

                await Task.Delay(3000, token);
            }
        }
    }
}
