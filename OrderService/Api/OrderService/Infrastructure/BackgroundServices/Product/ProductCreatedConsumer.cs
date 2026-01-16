using OrderService.Application.Commands;
using OrderService.Domain.Entities;
using RabbitMQ.Client.Events;
using RabbitMQ.Client;
using OrderService.Domain;
using System.Text;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;

namespace OrderService.Infrastructure.BackgroundServices.Product
{
    public class ProductCreatedConsumer : BackgroundService
    {
        private readonly IServiceScopeFactory _scopeFactory;
        private readonly ILogger<ProductCreatedConsumer> _logger;
        private readonly RabbitMqConnectionProvider _provider;

        public ProductCreatedConsumer(ILogger<ProductCreatedConsumer> logger, IServiceScopeFactory scopeFactory, RabbitMqConnectionProvider provider)
        {
            _scopeFactory = scopeFactory;
            _logger = logger;
            _provider = provider;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            var channel = await _provider.CreateChannelAsync();

            await channel.QueueDeclareAsync(
                QueueTypes.ProductCreate,
                durable: true,
                exclusive: false,
                autoDelete: false,
                arguments: null
            );

            var consumer = new AsyncEventingBasicConsumer(channel);
            consumer.ReceivedAsync += async (sender, args) =>
            {
                try
                {
                    var json = Encoding.UTF8.GetString(args.Body.ToArray());
                    var evt = JsonSerializer.Deserialize<ProductEventWrapper>(json);

                    if (evt != null)
                    {
                        var checkMessageStatus = await CheckMessageOverAttempt(evt);
                        if (!checkMessageStatus)
                        {
                            await channel.BasicRejectAsync(args.DeliveryTag, requeue: false);
                        }
                        else
                        {
                            await HandleEvent(evt);
                            await channel.BasicAckAsync(args.DeliveryTag, false);
                        }
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "[ProductCreateConsumer] Unhandled exception while processing message");

                    using var scope = _scopeFactory.CreateScope();
                    var db = scope.ServiceProvider.GetRequiredService<AppWriteDbContext>();

                    ProductEventWrapper? evt;
                    var json = Encoding.UTF8.GetString(args.Body.ToArray());

                    try
                    {                        
                        evt = JsonSerializer.Deserialize<ProductEventWrapper>(json);
                    }
                    catch (Exception jsonEx)
                    {
                        _logger.LogWarning(jsonEx, "[ProductCreateConsumer] Failed to deserialize event JSON");
                        await channel.BasicRejectAsync(args.DeliveryTag, requeue: false);
                        return;
                    }

                    if (evt is null)
                    {
                        _logger.LogWarning("[ProductCreateConsumer] Deserialized event is null");
                        await channel.BasicRejectAsync(args.DeliveryTag, requeue: false);
                        return;
                    }

                    var messageId = Guid.Parse(evt.MessageId);
                    var message = await db.OutboxMessages.FirstOrDefaultAsync(x => x.Id == messageId);

                    if (message is null)
                    {

                        _logger.LogWarning($"[ProductCreateConsumer] Outbox message not found: {evt.MessageId}");
                        await channel.BasicRejectAsync(args.DeliveryTag, requeue: false);
                        return;
                    }

                    if (message.Attempts >= 5)
                    {
                        _logger.LogWarning($"[ProductCreateConsumer] Max retry attempts reached, moving to dead letter. MessageId: {evt.MessageId}");

                        message.IsDeleted = true;
                        message.DateModified = DateTime.UtcNow;
                        db.OutboxMessages.Update(message);

                        var productEntity = await db.Products.FirstOrDefaultAsync(s => s.Id == evt.Product.Id);
                        if (productEntity is not null) 
                        {
                            productEntity.IsDeleted = true;
                            productEntity.DateModified = DateTime.UtcNow;
                            db.Products.Update(productEntity);
                        }                        

                        await db.SaveChangesAsync();

                        await channel.BasicRejectAsync(args.DeliveryTag, requeue: false);
                        return;
                    }

                    message.Attempts++;
                    await db.SaveChangesAsync();

                    _logger.LogError($"[ProductCreateConsumer] Reject message {evt.MessageId} with {message.Attempts} attempts");

                    await channel.BasicRejectAsync(args.DeliveryTag, requeue: true);
                }
            };

            await channel.BasicConsumeAsync(
                queue: QueueTypes.ProductCreate,
                autoAck: false,
                consumer: consumer
            );
        }

        private async Task HandleEvent(ProductEventWrapper evt)
        {
            try
            {
                using var scope = _scopeFactory.CreateScope();
                var db = scope.ServiceProvider.GetRequiredService<AppReadDbContext>();
                db.InboxMessages.Add(new InboxMessageEntity
                {
                    Id = Guid.NewGuid(),
                    Consumer = nameof(CreateProductEvent),
                    QueueType = QueueTypes.ProductCreate,
                    Payload = JsonSerializer.Serialize(evt),
                    ReceivedAt = DateTime.UtcNow,
                });

                db.Products.Add(evt.Product);
                await db.SaveChangesAsync();


                var dbWrite = scope.ServiceProvider.GetRequiredService<AppWriteDbContext>();
                var inboxMessageWrite = dbWrite.OutboxMessages.FirstOrDefault(s => s.Id == Guid.Parse(evt.MessageId));

                if(inboxMessageWrite != null)
                {
                    inboxMessageWrite.Published = true;
                    inboxMessageWrite.PublishedAt = DateTime.UtcNow;
                    dbWrite.Update(inboxMessageWrite);
                    await dbWrite.SaveChangesAsync();
                }
            }
            catch (Exception ex)
            {
                throw new Exception("");
            }
        }

        private async Task<bool> CheckMessageOverAttempt(ProductEventWrapper evt)
        {
            using var scope = _scopeFactory.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<AppWriteDbContext>();

            var message = await db.OutboxMessages.FirstOrDefaultAsync(s => s.Id == Guid.Parse(evt.MessageId));

            if(message != null && message.Attempts > 6)
            {
                var product = await db.Products.FirstOrDefaultAsync(s => evt.Product.Id == s.Id);
                if (product != null)
                {
                    product.IsDeleted = true;
                    db.Products.Update(product);

                    message.IsDeleted = true;
                    db.OutboxMessages.Update(message);

                    await db.SaveChangesAsync();
                    return false;
                }
            }

            return true;
        }
    }
}
