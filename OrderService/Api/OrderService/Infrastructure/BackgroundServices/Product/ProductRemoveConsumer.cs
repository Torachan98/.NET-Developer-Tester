using OrderService.Application.Commands;
using OrderService.Domain.Entities;
using OrderService.Domain;
using System.Text.Json;
using RabbitMQ.Client.Events;
using System.Text;
using RabbitMQ.Client;
using Microsoft.EntityFrameworkCore;

namespace OrderService.Infrastructure.BackgroundServices.Product
{
    public class ProductRemoveConsumer : BackgroundService
    {
        private readonly IServiceScopeFactory _scopeFactory;
        private readonly ILogger<ProductRemoveConsumer> _logger;
        private readonly RabbitMqConnectionProvider _provider;

        public ProductRemoveConsumer(ILogger<ProductRemoveConsumer> logger, IServiceScopeFactory scopeFactory, RabbitMqConnectionProvider provider)
        {
            _scopeFactory = scopeFactory;
            _logger = logger;
            _provider = provider;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            var channel = await _provider.CreateChannelAsync();

            await channel.QueueDeclareAsync(
                QueueTypes.ProductDelete,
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
                        await HandleEvent(evt);
                    }                    

                    await channel.BasicAckAsync(args.DeliveryTag, false);
                }
                catch (Exception ex)
                {
                    //int retry = 0;
                    //if (args.BasicProperties?.Headers != null &&
                    //    args.BasicProperties.Headers.TryGetValue("x-retry", out var raw))
                    //{
                    //    retry = Convert.ToInt32(raw);
                    //}

                    //retry++;

                    //if (retry > 5)
                    //{
                    //    await channel.BasicRejectAsync(args.DeliveryTag, requeue: false);
                    //    await channel.BasicPublishAsync(
                    //        exchange: "",
                    //        routingKey: QueueTypes.ProductDelete,
                    //        mandatory: false,
                    //        body: args.Body
                    //    );

                    //    Console.WriteLine("Retry exceeded → published to ProductDelete");
                    //    return;
                    //}
                    //else
                    //{
                    //    var props = new BasicProperties();
                    //    props.Headers = new Dictionary<string, object> { { "x-retry", retry } };

                    //    await channel.BasicPublishAsync(
                    //        exchange: "",
                    //        routingKey: QueueTypes.ProductCreate,
                    //        mandatory: false,
                    //        basicProperties: props,
                    //        body: args.Body
                    //    );

                    //    await channel.BasicAckAsync(args.DeliveryTag, false);
                    //}
                }
            };

            await channel.BasicConsumeAsync(
                queue: QueueTypes.ProductDelete,
                autoAck: false,
                consumer: consumer
            );
        }

        private async Task HandleEvent(ProductEventWrapper evt)
        {
            using var scope = _scopeFactory.CreateScope();
            var dbRead = scope.ServiceProvider.GetRequiredService<AppReadDbContext>();
            var dbWrite = scope.ServiceProvider.GetRequiredService<AppWriteDbContext>();

            var productRead = await dbRead.Products.FirstOrDefaultAsync(x => x.Id == evt.Product.Id);

            if (productRead != null)
            {
                productRead.IsDeleted = true;
                dbRead.Products.Update(productRead);
                var inboxMessage = await dbRead.InboxMessages.FirstOrDefaultAsync(x => x.Payload.Contains($"\"MessageId\":\"{evt.MessageId}\""));

                if (inboxMessage != null)
                {
                    inboxMessage.Consumer = JsonSerializer.Serialize(new { QueueType = QueueTypes.ProductDelete, ProductId = productRead.Id });
                    dbRead.InboxMessages.Update(inboxMessage);
                }
            }

            var productWrite = await dbWrite.Products.FirstOrDefaultAsync(x => x.Id == evt.Product.Id);
            if (productWrite != null)
            {
                dbWrite.Products.Remove(evt.Product);
                var inboxMessage = await dbRead.InboxMessages.FirstOrDefaultAsync(x => x.Consumer.Contains($"ProductId={productWrite.Id}"));
            }


            dbWrite.InboxMessages.Add(new InboxMessageEntity
            {
                Id = Guid.NewGuid(),
                QueueType = QueueTypes.ProductDelete,
                Consumer =  nameof(DeleteProductEvent), 
                Payload = JsonSerializer.Serialize(new { ProductId = evt.Product.Id }),
                ReceivedAt = DateTime.UtcNow,
            });

            await dbRead.SaveChangesAsync();
        }
    }
}
