using OrderService.Application.Commands;
using OrderService.Domain;
using RabbitMQ.Client.Events;
using System.Text.Json;
using System.Text;
using Microsoft.EntityFrameworkCore;
using OrderService.Domain.Entities;

namespace OrderService.Infrastructure.BackgroundServices.Order
{
    public class OrderDeletedConsumer : BackgroundService
    {
        private readonly IServiceScopeFactory _scopeFactory;
        private readonly ILogger<OrderDeletedConsumer> _logger;
        private readonly RabbitMqConnectionProvider _provider;

        public OrderDeletedConsumer(IServiceScopeFactory scopeFactory, ILogger<OrderDeletedConsumer> logger, RabbitMqConnectionProvider provider)
        {
            _logger = logger;
            _scopeFactory = scopeFactory;
            _provider = provider;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            var channel = await _provider.CreateChannelAsync();

            await channel.QueueDeclareAsync(
                QueueTypes.OrderDelete,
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
                    var evt = JsonSerializer.Deserialize<OrderDeleteEventWrapper>(json);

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
                    _logger.LogError(ex, "[OrderDeletedConsumer] Unhandled exception while processing message");

                    using var scope = _scopeFactory.CreateScope();
                    var db = scope.ServiceProvider.GetRequiredService<AppWriteDbContext>();

                    OrderEventWrapper? evt;

                    var json = Encoding.UTF8.GetString(args.Body.ToArray());
                    try
                    {
                        evt = JsonSerializer.Deserialize<OrderEventWrapper>(json);
                    }
                    catch (Exception jsonEx)
                    {
                        _logger.LogWarning(jsonEx, "[OrderDeletedConsumer] Failed to deserialize event JSON");
                        await channel.BasicRejectAsync(args.DeliveryTag, requeue: false);
                        return;
                    }

                    if (evt is null)
                    {
                        _logger.LogWarning("[OrderDeletedConsumer] Deserialized event is null");
                        await channel.BasicRejectAsync(args.DeliveryTag, requeue: false);
                        return;
                    }

                    var messageId = Guid.Parse(evt.MessageId);
                    var message = await db.OutboxMessages.FirstOrDefaultAsync(x => x.Id == messageId);

                    if (message is null)
                    {
                        _logger.LogWarning($"[OrderDeletedConsumer] Outbox message not found: {evt.MessageId}");
                        await channel.BasicRejectAsync(args.DeliveryTag, requeue: false);
                        return;
                    }

                    if (message.Attempts >= 5)
                    {
                        _logger.LogWarning(
                            $"[OrderDeletedConsumer] Max retry attempts reached, forcing delete. MessageId: {evt.MessageId}");

                        message.IsDeleted = true;
                        message.DateModified = DateTime.UtcNow;
                        db.OutboxMessages.Update(message);

                        var orderEntity = await db.Orders.FirstOrDefaultAsync(o => o.Id == evt.Order.Id);
                        var orderDetailEntities = await db.OrderDetails
                            .Where(d => d.OrderId == evt.Order.Id)
                            .ToListAsync();

                        if (orderEntity is not null)
                        {
                            orderEntity.IsDeleted = true;
                            orderEntity.DateModified = DateTime.UtcNow;
                            db.Orders.Update(orderEntity);
                        }

                        if (orderDetailEntities.Any())
                        {
                            foreach (var detail in orderDetailEntities)
                            {
                                detail.IsDeleted = true;
                                detail.DateModified = DateTime.UtcNow;
                            }

                            db.OrderDetails.UpdateRange(orderDetailEntities);
                        }

                        await db.SaveChangesAsync();

                        await channel.BasicRejectAsync(args.DeliveryTag, requeue: false);
                        return;
                    }

                    message.Attempts++;
                    await db.SaveChangesAsync();

                    _logger.LogError(
                        $"[OrderDeletedConsumer] Reject message {evt.MessageId} with {message.Attempts} attempts");

                    await channel.BasicRejectAsync(args.DeliveryTag, requeue: true);
                }
            };
        }

        private async Task HandleEvent(OrderDeleteEventWrapper evt)
        {
            try
            {
                using var scope = _scopeFactory.CreateScope();
                var dbRead = scope.ServiceProvider.GetRequiredService<AppReadDbContext>();
                dbRead.InboxMessages.Add(new InboxMessageEntity
                {
                    Id = Guid.NewGuid(),
                    Consumer = nameof(OrderDeleteEvent),
                    QueueType = QueueTypes.OrderDelete,
                    Payload = JsonSerializer.Serialize(evt),
                    ReceivedAt = DateTime.UtcNow,
                });

                var orderEntity = await dbRead.Orders.FirstOrDefaultAsync(s => s.Id == evt.Order.OrderId);
                var orderDetail = await dbRead.OrderDetails.Where(s => evt.Order.orderDetailIds.Contains(s.Id)).ToListAsync();

                if(orderEntity != null)
                {
                    orderEntity.IsDeleted = true;
                    orderEntity.DateModified = DateTime.UtcNow;
                    dbRead.Orders.Update(orderEntity);
                }

                if (orderDetail != null && orderDetail.Count > 0)
                {
                    orderDetail.ForEach(s =>
                    {
                        s.IsDeleted = true;
                        s.DateModified = DateTime.UtcNow;
                        dbRead.OrderDetails.Update(s);
                    });
                }

                var dbWrite = scope.ServiceProvider.GetRequiredService<AppWriteDbContext>();
                var inboxMessageWrite = dbWrite.OutboxMessages.FirstOrDefault(s => s.Id == Guid.Parse(evt.MessageId));

                if (inboxMessageWrite != null)
                {
                    inboxMessageWrite.Published = true;
                    inboxMessageWrite.PublishedAt = DateTime.UtcNow;
                    dbWrite.Update(inboxMessageWrite);
                    await dbWrite.SaveChangesAsync();
                }
            }
            catch (Exception ex)
            {
                _logger.LogError($"[OrderCreateConsumer] Handling event issue: {ex.ToString()}");
            }
        }

        private async Task<bool> CheckMessageOverAttempt(OrderDeleteEventWrapper evt)
        {
            using var scope = _scopeFactory.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<AppWriteDbContext>();

            var message = await db.OutboxMessages.FirstOrDefaultAsync(s => s.Id == Guid.Parse(evt.MessageId));

            if (message != null && message.Attempts >= 5)
            {
                var order = await db.Orders.FirstOrDefaultAsync(s => evt.Order.OrderId == s.Id);
                var orderDetails = await db.OrderDetails.Where(s => s.OrderId == evt.Order.OrderId).ToListAsync();

                if (order != null)
                {
                    order.IsDeleted = true;
                    db.Orders.Update(order);

                    message.IsDeleted = true;
                    db.OutboxMessages.Update(message);

                    if (orderDetails.Count > 0)
                    {
                        foreach (var item in orderDetails)
                        {
                            item.IsDeleted = true;
                            db.OrderDetails.Update(item);
                        }
                    }

                    await db.SaveChangesAsync();
                    return false;
                }
            }

            return true;
        }
    }
}
