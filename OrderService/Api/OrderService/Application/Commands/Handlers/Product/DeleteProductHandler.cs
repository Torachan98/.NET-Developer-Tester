using MediatR;
using OrderService.Infrastructure.Repositories.UnitOfWork;
using OrderService.Infrastructure.Repositories;
using OrderService.Infrastructure;
using OrderService.Domain;
using System.Text.Json;
using OrderService.Domain.Entities;
using System.Text.Json.Serialization;

namespace OrderService.Application.Commands.Handlers.Product
{
    public class DeleteProductHandler : IRequestHandler<DeleteProductCommand, Guid>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly ILogger<DeleteProductHandler> _logger;
        private readonly IRabbitPublisher _publisher;
        private readonly IProductRepository _productRepository;
        private readonly IOutboxMessageRepository _outboxMessageRepository;

        public DeleteProductHandler(IUnitOfWork unitOfWork,
           ILogger<DeleteProductHandler> logger,
           IRabbitPublisher rabbitPublisher,
           IProductRepository productRepository,
           IOutboxMessageRepository outboxMessageRepository)
        {
            _logger = logger;
            _unitOfWork = unitOfWork;
            _publisher = rabbitPublisher;
            _productRepository = productRepository;
            _outboxMessageRepository = outboxMessageRepository;
        }

        public async Task<Guid> Handle(DeleteProductCommand request, CancellationToken cancellationToken)
        {
            var productEntity = _productRepository.GetSingle(x => x.Id == Guid.Parse(request.ProductId));
            if (productEntity == null)
            {
                return Guid.NewGuid();
            }

            _productRepository.Delete(productEntity);

            var outbox = new OutboxMessageEntity
            {
                QueueType = QueueTypes.ProductDelete,
                EventType = nameof(DeleteProductEvent),
                Payload = JsonSerializer.Serialize(new { ProductId = productEntity.Id }),
                Published = false,
                DateCreated = DateTime.UtcNow,
                DateModified = DateTime.UtcNow,
                IsDeleted = false,
            };

            var messageId = _outboxMessageRepository.Add(outbox);

            try
            {
                await _unitOfWork.CommitAsync(cancellationToken);

                await _publisher.PublishAsync(QueueTypes.ProductDelete, JsonSerializer.Serialize(new DeleteProductEvent(messageId.Id.ToString(), productEntity.Id.ToString()), 
                new JsonSerializerOptions
                {
                    ReferenceHandler = ReferenceHandler.IgnoreCycles,
                    WriteIndented = true
                }), string.Empty);
            }
            catch (Exception ex)
            {
                _logger.LogError("[DeleteProductHandler] Exception: {0} - Payload: {1}", ex.ToString(), JsonSerializer.Serialize(request));
                throw new Exception(ex.ToString());
            }

            return messageId.Id;
        }
    }
}
