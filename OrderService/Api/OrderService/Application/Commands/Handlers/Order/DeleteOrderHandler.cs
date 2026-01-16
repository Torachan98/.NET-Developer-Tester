using AutoMapper;
using MediatR;
using OrderService.Domain.DTOs;
using OrderService.Infrastructure.Repositories.UnitOfWork;
using OrderService.Infrastructure.Repositories;
using OrderService.Infrastructure;
using Microsoft.EntityFrameworkCore;
using OrderService.Domain;
using System.Text.Json.Serialization;
using System.Text.Json;
using OrderService.Domain.Entities;

namespace OrderService.Application.Commands.Handlers.Order
{
    public class DeleteOrderHandler : IRequestHandler<DeleteOrderCommand,DeleteOrderResult>
    {
        private readonly IMapper _mapper;
        private readonly ILogger<DeleteOrderHandler> _logger;
        private readonly IUnitOfWork _unitOfWork;
        private readonly IRabbitPublisher _publisher;
        private readonly IOrderRepository _orderRepository;
        private readonly IOrderDetailRepository _orderDetailRepoitory;
        private readonly IOutboxMessageRepository _outboxMessageRepository;

        public DeleteOrderHandler(IMapper mapper,
            IUnitOfWork unitOfWork,
            ILogger<DeleteOrderHandler> logger,
            IRabbitPublisher publisher,
            IOrderRepository orderRepository,
            IOrderDetailRepository orderDetailRepository,
            IOutboxMessageRepository outboxMessageRepository)
        {
            _mapper = mapper;
            _logger = logger;
            _unitOfWork = unitOfWork;
            _publisher = publisher;
            _orderRepository = orderRepository;
            _orderDetailRepoitory = orderDetailRepository;
            _outboxMessageRepository = outboxMessageRepository;
        }

        public async Task<DeleteOrderResult> Handle(DeleteOrderCommand request, CancellationToken cancellationToken)
        {
            var orderEntity = _orderRepository.GetSingle(s => s.Id == request.OrderId);
            var oderDetailEntity = await _orderDetailRepoitory.Get(s => s.OrderId == request.OrderId).Select(s => s.Id).ToArrayAsync();

            if(orderEntity == null)
            {
                return new DeleteOrderResult(false, null);
            }

            _orderRepository.DeleteWhere(s => s.Id == request.OrderId);
            _orderDetailRepoitory.DeleteWhere(s => s.OrderId == request.OrderId);

            var messageId = Guid.NewGuid();
            _outboxMessageRepository.Add(new OutboxMessageEntity()
            {
                Id = messageId,
                QueueType = QueueTypes.OrderDelete,
                EventType = nameof(OrderDeleteEvent),
                Published = false,
                DateCreated = DateTime.UtcNow,
                DateModified = DateTime.UtcNow,
                IsDeleted = false,
                Payload = JsonSerializer.Serialize(new
                {
                    MessageId = messageId,
                    Order = new { orderId = orderEntity.Id, orderDetailIds = oderDetailEntity }
                },
                new JsonSerializerOptions
                {
                    ReferenceHandler = ReferenceHandler.IgnoreCycles,
                    WriteIndented = true
                })
            });

            try
            {
                await _unitOfWork.CommitAsync();

                await _publisher.PublishAsync(QueueTypes.OrderDelete, JsonSerializer.Serialize(new
                {
                    MessageId = messageId,
                    Order = new { orderId = orderEntity.Id, orderDetailIds = oderDetailEntity }
                }, new JsonSerializerOptions
                {
                    ReferenceHandler = ReferenceHandler.IgnoreCycles,
                    WriteIndented = true
                }), string.Empty);
            }
            catch (Exception ex)
            {
                _logger.LogError("[DeleteOrderHandler] Exception: {0} - Payload: {1}", ex.ToString(), JsonSerializer.Serialize(request));
                throw new Exception(ex.ToString());
            }

            return new DeleteOrderResult(true, orderEntity.Id);
        }
    }
}
