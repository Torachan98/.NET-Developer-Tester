using OrderService.Application.Commands;
using OrderService.Domain;
using RabbitMQ.Client;
using RabbitMQ.Client.Events;
using System.Text.Json;
using System.Text;
using OrderService.Domain.Entities;
using System;
using OrderService.Application;
using Microsoft.EntityFrameworkCore;

namespace OrderService.Infrastructure.BackgroundServices.Order
{
    public class OrderUpdatedConsumer : BackgroundService
    {
        private readonly IServiceScopeFactory _scopeFactory;
        private readonly ILogger<OrderUpdatedConsumer> _logger;
        private readonly RabbitMqConnectionProvider _provider;

        public OrderUpdatedConsumer(IServiceScopeFactory scopeFactory, ILogger<OrderUpdatedConsumer> logger, RabbitMqConnectionProvider provider)
        {
            _logger = logger;
            _scopeFactory = scopeFactory;
            _provider = provider;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            var channel = await _provider.CreateChannelAsync();

            await channel.QueueDeclareAsync(
                QueueTypes.OrderUpdate,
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
                    var evt = JsonSerializer.Deserialize<OrderEventWrapper>(json);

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
                    _logger.LogError(ex, "[OrderUpdateConsumer] Unhandled exception while processing message");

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
                        _logger.LogWarning(jsonEx, "[OrderUpdateConsumer] Failed to deserialize event JSON");

                        await channel.BasicRejectAsync(args.DeliveryTag, requeue: false);
                        return;
                    }

                    if (evt is null)
                    {
                        _logger.LogWarning("[OrderUpdateConsumer] Deserialized event is null");

                        await channel.BasicRejectAsync(args.DeliveryTag, requeue: false);
                        return;
                    }

                    var messageId = Guid.Parse(evt.MessageId);
                    var message = await db.OutboxMessages.FirstOrDefaultAsync(x => x.Id == messageId);

                    if (message is null)
                    {
                        _logger.LogWarning($"[OrderUpdateConsumer] Outbox message not found: {evt.MessageId}");
                        await channel.BasicRejectAsync(args.DeliveryTag, requeue: false);
                        return;
                    }

                    if (message.Attempts >= 5)
                    {
                        _logger.LogError($"[OrderUpdateConsumer] Max retry attempts reached, moving to dead letter. MessageId: {evt.MessageId}");

                        message.IsDeleted = true;                        

                        var orderEntity = await db.Orders.FirstOrDefaultAsync(s => s.Id == evt.Order.Id);
                        var orderDetailEntity = await db.OrderDetails.Where(s => s.OrderId == evt.Order.Id).ToListAsync();

                        var dbRead = scope.ServiceProvider.GetRequiredService<AppReadDbContext>();
                        var orderEntityRead = await dbRead.Orders.FirstOrDefaultAsync(s => s.Id == evt.Order.Id);
                        var orderDetailEntityRead = await dbRead.OrderDetails.Where(s=>s.OrderId  == evt.Order.Id).ToListAsync();

                        if (orderEntity is not null)
                        {
                            UtilityHelper.MapTo(orderEntityRead, orderEntity);                   

                            orderEntity.DateModified = DateTime.UtcNow;
                            db.Orders.Update(orderEntity);

                            foreach (var item in orderDetailEntity)
                            {
                                var orderDetailItemRead = orderDetailEntityRead.FirstOrDefault(s => s.Id == item.Id);
                                if(orderDetailItemRead is not null)
                                {
                                    UtilityHelper.MapTo(orderDetailItemRead, item);
                                    item.IsDeleted = true;
                                    item.DateModified = DateTime.UtcNow;
                                }                                
                            }

                            db.OrderDetails.UpdateRange(orderDetailEntity);
                        }

                        await db.SaveChangesAsync();

                        await channel.BasicRejectAsync(args.DeliveryTag, requeue: false);
                        return;
                    }

                    message.Attempts++;
                    

                    _logger.LogError($"[OrderUpdateConsumer] Reject message {evt.MessageId} with {message.Attempts} attempts");
                    await db.SaveChangesAsync();

                    await channel.BasicRejectAsync(args.DeliveryTag, requeue: true);
                }
            };

            await channel.BasicConsumeAsync(
                queue: QueueTypes.OrderUpdate,
                autoAck: false,
                consumer: consumer
            );
        }

        private async Task HandleEvent(OrderEventWrapper evt)
        {
            try
            {
                using var scope = _scopeFactory.CreateScope();
                var dbRead = scope.ServiceProvider.GetRequiredService<AppReadDbContext>();
                dbRead.InboxMessages.Add(new InboxMessageEntity
                {
                    Id = Guid.NewGuid(),
                    Consumer = nameof(OrderUpdateEvent),
                    QueueType = QueueTypes.OrderUpdate,
                    Payload = JsonSerializer.Serialize(evt),
                    ReceivedAt = DateTime.UtcNow,
                });

                var orderEntity = await dbRead.Orders.Include(o => o.OrderDetails).FirstOrDefaultAsync(s => s.Id == evt.Order.Id);
                if(orderEntity != null)
                {
                    dbRead.Entry(orderEntity).CurrentValues.SetValues(evt.Order);

                    foreach (var detail in evt.Order.OrderDetails)
                    {
                        var existingDetail = orderEntity.OrderDetails.FirstOrDefault(d => d.Id == detail.Id);

                        if (existingDetail != null)
                        {
                            dbRead.Entry(existingDetail).CurrentValues.SetValues(detail);
                        }
                    }
                }
                await dbRead.SaveChangesAsync();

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
                _logger.LogError($"[OrderUpdateEvent] Handling event issue: {ex.ToString()}");
            }
        }

        private async Task<bool> CheckMessageOverAttempt(OrderEventWrapper evt)
        {
            using var scope = _scopeFactory.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<AppWriteDbContext>();

            var message = await db.OutboxMessages.FirstOrDefaultAsync(s => s.Id == Guid.Parse(evt.MessageId));

            if (message != null && message.Attempts >= 5)
            {
                var order = await db.Orders.FirstOrDefaultAsync(s => evt.Order.Id == s.Id);
                var orderDetails = await db.OrderDetails.Where(s => s.OrderId == evt.Order.Id).ToListAsync();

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