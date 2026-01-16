using AutoMapper;
using MediatR;
using OrderService.Domain.DTOs;
using OrderService.Infrastructure.Repositories.UnitOfWork;
using OrderService.Infrastructure.Repositories;
using OrderService.Infrastructure;
using Microsoft.EntityFrameworkCore;
using OrderService.Domain.Entities;
using OrderService.Domain;
using System.Text.Json.Serialization;
using System.Text.Json;

namespace OrderService.Application.Commands.Handlers.Order
{
    public class UpdateOrderHandler : IRequestHandler<UpdateOrderCommmand, OrderDTO?>
    {
        private readonly IMapper _mapper;
        ILogger<UpdateOrderHandler> _logger;
        private readonly IUnitOfWork _unitOfWork;
        private readonly IRabbitPublisher _publisher;
        private readonly IProductRepository _productRepository;
        private readonly IOrderRepository _orderRepository;
        private readonly IOrderDetailRepository _orderDetailRepoitory;
        private readonly IOutboxMessageRepository _outboxMessageRepository;

        public UpdateOrderHandler(IMapper mapper,
            IUnitOfWork unitOfWork,
            ILogger<UpdateOrderHandler> logger,
            IRabbitPublisher publisher,
            IProductRepository productRepository,
            IOrderRepository orderRepository,
            IOrderDetailRepository orderDetailRepository,
            IOutboxMessageRepository outboxMessageRepository)
        {
            _mapper = mapper;
            _unitOfWork = unitOfWork;
            _logger = logger;
            _publisher = publisher;
            _productRepository = productRepository;
            _orderRepository = orderRepository;
            _orderDetailRepoitory = orderDetailRepository;
            _outboxMessageRepository = outboxMessageRepository;
        }

        public async Task<OrderDTO?> Handle(UpdateOrderCommmand request, CancellationToken cancellationToken)
        {
            if(request.Order == null)
            {
                return null;
            }

            var orderEntity = await _orderRepository.Get(s => s.Id == request.Order.Id).FirstOrDefaultAsync();
            var orderDetail = await _orderDetailRepoitory.Get(s => s.OrderId == request.Order.Id).ToListAsync();

            if(orderEntity == null)
            {
                return null;
            }

            if (!string.IsNullOrEmpty(request.Order.CustomerName))
            {
                orderEntity.CustomerName = request.Order.CustomerName;
            }

            if (!string.IsNullOrEmpty(request.Order.PhoneNumber))
            {
                orderEntity.PhoneNumber = request.Order.PhoneNumber;
            }

            if (!string.IsNullOrEmpty(request.Order.Address))
            {
                orderEntity.Address = request.Order.Address;
            }
            
            if (!string.IsNullOrEmpty(request.Order.Email))
            {
                orderEntity.Email = request.Order.Email;
            } 
            
            if (!string.IsNullOrEmpty(request.Order.Status))
            {
                orderEntity.Status = request.Order.Status;
            }

            if (!string.IsNullOrEmpty(request.Order.Note))
            {
                orderEntity.Note = request.Order.Note;
            }

            _orderRepository.Update(orderEntity);

            if(request.Order.OrderDetails != null && request.Order.OrderDetails.Count > 0)
            {
                foreach (var item in request.Order.OrderDetails)
                {
                    var orderDetailItem = orderDetail.FirstOrDefault(s => s.Id == item.Id);
                    _mapper.Map(item, orderDetailItem);

                    if(orderDetailItem != null)
                    {
                        orderEntity.OrderDetails.Add(orderDetailItem);
                        _orderDetailRepoitory.Update(orderDetailItem);
                    }
                }
            }

            var evt = new OrderUpdateEvent(orderEntity);
            var messageId = Guid.NewGuid();
            _outboxMessageRepository.Add(new OutboxMessageEntity()
            {
                Id = messageId,
                QueueType = QueueTypes.OrderUpdate,
                EventType = nameof(OrderUpdateEvent),
                Published = false,
                DateCreated = DateTime.UtcNow,
                DateModified = DateTime.UtcNow,
                IsDeleted = false,
                Payload = JsonSerializer.Serialize(new { MessageId = messageId, evt.Order }, new JsonSerializerOptions
                {
                    ReferenceHandler = ReferenceHandler.IgnoreCycles,
                    WriteIndented = true
                })
            });

            try
            {
                await _unitOfWork.CommitAsync();

                await _publisher.PublishAsync(QueueTypes.OrderUpdate, JsonSerializer.Serialize(new { MessageId = messageId, evt.Order }, new JsonSerializerOptions
                {
                    ReferenceHandler = ReferenceHandler.IgnoreCycles,
                    WriteIndented = true
                }), string.Empty);
            }
            catch (Exception ex)
            {
                _logger.LogError("[UpdateOrderHandler] Exception: {0} - Payload: {1}", ex.ToString(), JsonSerializer.Serialize(request));
                throw new Exception(ex.ToString());
            }

            return _mapper.Map<OrderDTO>(orderEntity);
        }
    }
}
