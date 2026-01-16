using RabbitMQ.Client;

namespace OrderService.Infrastructure
{
    public class RabbitMqConnectionProvider
    {
        private readonly ConnectionFactory _factory;
        private IConnection? _connection;
        private readonly SemaphoreSlim _lock = new(1, 1);

        public RabbitMqConnectionProvider(IConfiguration config)
        {
            _factory = new ConnectionFactory
            {
                HostName = config["RabbitMQ:Host"] ?? "localhost",
                Port = int.Parse(config["RabbitMQ:Port"] ?? "5672"),
                UserName = config["RabbitMQ:User"] ?? "guest",
                Password = config["RabbitMQ:Pass"] ?? "guest",
                ConsumerDispatchConcurrency = 1
            };
        }

        public async Task<IChannel> CreateChannelAsync()
        {
            var conn = await GetConnectionAsync();
            return await conn.CreateChannelAsync();
        }

        public async Task<IConnection> GetConnectionAsync()
        {
            if (_connection is not null && _connection.IsOpen)
                return _connection;

            await _lock.WaitAsync();
            try
            {
                if (_connection is null || !_connection.IsOpen)
                {
                    _connection = await _factory.CreateConnectionAsync();
                }
            }
            finally
            {
                _lock.Release();
            }

            return _connection;
        }
    }
}
