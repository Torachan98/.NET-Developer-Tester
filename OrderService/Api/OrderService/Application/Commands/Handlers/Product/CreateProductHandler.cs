using OrderService.Domain.Entities;
using OrderService.Infrastructure.Repositories.UnitOfWork;
using OrderService.Infrastructure.Repositories;
using OrderService.Infrastructure;
using System.Text.Json;
using OrderService.Domain;
using MediatR;
using System.Text.Json.Serialization;

namespace OrderService.Application.Commands.Handlers.Product
{
    public class CreateProductHandler : IRequestHandler<CreateProductCommand, Guid>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly ILogger<CreateProductHandler> _logger;
        private readonly IRabbitPublisher _publisher;
        private readonly IProductRepository _productRepository;
        private readonly IOutboxMessageRepository _outboxMessageRepository;

        public CreateProductHandler(IUnitOfWork unitOfWork,
            ILogger<CreateProductHandler> logger,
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

        public async Task<Guid> Handle(CreateProductCommand request, CancellationToken cancellationToken)
        {
            var isExistedProduct = _productRepository.Get().Any(s => s.Id == Guid.Parse(request.ProductId) || s.Name == request.Name);
            if (isExistedProduct)
            {
                return Guid.Parse(request.ProductId);
            }

            var productEntity = _productRepository.Add(new ProductEntity
            {
                Id = Guid.NewGuid(),
                Name = request.Name,
                Price = request.Price,
                Description = request.Description,
                DateCreated = DateTime.UtcNow,
                DateModified = DateTime.UtcNow,
                IsDeleted = false,
            });

            var evt = new CreateProductEvent(productEntity);

            var messageId = Guid.NewGuid();
            var outbox = new OutboxMessageEntity
            {
                Id = messageId,
                QueueType = QueueTypes.ProductCreate,
                EventType = nameof(CreateProductEvent),
                Payload = JsonSerializer.Serialize(new { MessageId = messageId, evt.Product }),
                Published = false,
                DateCreated = DateTime.UtcNow,
                DateModified = DateTime.UtcNow,
                IsDeleted = false,
            };

            _outboxMessageRepository.Add(outbox);

            try
            {
                await _unitOfWork.CommitAsync(cancellationToken);

                await _publisher.PublishAsync(QueueTypes.ProductCreate, JsonSerializer.Serialize(new { MessageId = messageId, evt.Product }, new JsonSerializerOptions
                {
                    ReferenceHandler = ReferenceHandler.IgnoreCycles,
                    WriteIndented = true
                }), string.Empty);
            }
            catch (Exception ex) 
            {
                _logger.LogError("[CreateProductHandler] Exception: {0} - Payload: {1}", ex.ToString(), JsonSerializer.Serialize(productEntity));
                throw new Exception(ex.ToString());
            }            

            return productEntity.Id;
        }
    }
}
