using RabbitMQ.Client;
using System.Text;

namespace OrderService.Infrastructure
{
    public interface IRabbitPublisher
    {
        Task PublishAsync(string queueName, string message, string exchange);
    }

    public class RabbitPublisher : IRabbitPublisher
    {
        private readonly RabbitMqConnectionProvider _connectionProvider;

        public RabbitPublisher(RabbitMqConnectionProvider connectionProvider)
        {
            _connectionProvider = connectionProvider;
        }

        public async Task PublishAsync(string queueName, string message, string exchange)
        {
            var connection = await _connectionProvider.GetConnectionAsync();
            using var channel = await connection.CreateChannelAsync();

            // Declare queue once (if exists, nothing happens)
            await channel.QueueDeclareAsync(
                queue: queueName,
                durable: true,
                exclusive: false,
                autoDelete: false,
                arguments: null
            );

            var body = Encoding.UTF8.GetBytes(message);

            await channel.BasicPublishAsync(
                exchange: exchange,
                routingKey: queueName,
                mandatory: false,
                basicProperties: new BasicProperties(),
                body: body
            );
        }
    }
}
