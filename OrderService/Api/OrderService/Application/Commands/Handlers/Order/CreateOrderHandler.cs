using AutoMapper;
using MediatR;
using Microsoft.EntityFrameworkCore;
using OrderService.Domain;
using OrderService.Domain.DTOs;
using OrderService.Domain.Entities;
using OrderService.Infrastructure;
using OrderService.Infrastructure.Repositories;
using OrderService.Infrastructure.Repositories.UnitOfWork;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace OrderService.Application.Commands.Handlers.Order
{
    public class CreateOrderHandler : IRequestHandler<CreateOrderCommand, OrderDTO>
    {
        private readonly IMapper _mapper;
        private readonly ILogger<CreateOrderHandler> _logger;
        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly IUnitOfWork _unitOfWork;
        private readonly IRabbitPublisher _publisher;
        private readonly IProductRepository _productRepository;
        private readonly IOrderRepository _orderRepository;
        private readonly IOrderDetailRepository _orderDetailRepoitory;
        private readonly IOutboxMessageRepository _outboxMessageRepository;

        public CreateOrderHandler(IMapper mapper,
            IUnitOfWork unitOfWork,
            ILogger<CreateOrderHandler> logger,
            IHttpContextAccessor httpContextAccessor,
            IRabbitPublisher publisher,
            IProductRepository productRepository,
            IOrderRepository orderRepository,
            IOrderDetailRepository orderDetailRepository,
            IOutboxMessageRepository outboxMessageRepository)
        {
            _mapper = mapper;
            _logger = logger;
            _httpContextAccessor = httpContextAccessor;
            _unitOfWork = unitOfWork;
            _publisher = publisher;
            _productRepository = productRepository;
            _orderRepository = orderRepository;
            _orderDetailRepoitory = orderDetailRepository;
            _outboxMessageRepository = outboxMessageRepository;
        }

        public async Task<OrderDTO> Handle(CreateOrderCommand request, CancellationToken cancellationToken)
        {
            var orderDetails = new List<OrderDetailEntity>();
            var productIdRequest = request.OrderDetails
                                .Select(od => od.ProductId)
                                .ToList();

            var products = await _productRepository.Get(s => productIdRequest.Contains(s.Id)).ToListAsync();
            var orderId = Guid.NewGuid();

            for (int i = 0; i < request.OrderDetails.Count(); i++)
            {
                var product = products.First(s => s.Id == request.OrderDetails[i].ProductId);

                orderDetails.Add(new OrderDetailEntity()
                {
                    OrderId = orderId,
                    ProductId = product.Id,
                    Price = product.Price,
                    Quantity = request.OrderDetails[i].Quantity,
                    PriceTotal = request.OrderDetails[i].Quantity * product.Price,
                    Tax = request.OrderDetails[i].Quantity * product.Price * 0.08m,
                    Discount = 0
                });
            }

            var order = new OrderEntity
            {
                Id = orderId,
                CustomerName = request.CustomerName,
                Email = request.Email,
                PhoneNumber = request.PhoneNumber,
                Address = request.Address,
                TotalGross = orderDetails.Sum(s => s.PriceTotal),
                TotalDiscount = orderDetails.Sum(s => s.Discount),
                TotalTax = orderDetails.Sum(s => s.Tax),
                TotalNet = orderDetails.Sum(s => s.PriceTotal)
            };

            var userAuthorize = _httpContextAccessor.HttpContext!.Items["User"] as IdentityCore.Services.UserInfoResponse;
            if (userAuthorize != null)
            {
                order.UserId = Guid.Parse(userAuthorize.UserId);
            }

            _orderRepository.Add(order);
            _orderDetailRepoitory.AddRange(orderDetails);

            order.OrderDetails = orderDetails;

            var evt = new OrderCreatedEvent(order);
            var messageId = Guid.NewGuid();
            var outbox = new OutboxMessageEntity
            {
                Id = messageId,
                QueueType = QueueTypes.OrderCreate,
                EventType = nameof(OrderCreatedEvent),
                Published = false,
                DateCreated = DateTime.UtcNow,
                DateModified = DateTime.UtcNow,
                IsDeleted = false,
                Payload = JsonSerializer.Serialize(new { MessageId = messageId, evt.Order }, new JsonSerializerOptions
                {
                    ReferenceHandler = ReferenceHandler.IgnoreCycles,
                    WriteIndented = true
                })
            };

            _outboxMessageRepository.Add(outbox);

            try
            {
                await _unitOfWork.CommitAsync(cancellationToken);

                await _publisher.PublishAsync(QueueTypes.OrderCreate, JsonSerializer.Serialize(new { MessageId = messageId, evt.Order }, new JsonSerializerOptions
                {
                    ReferenceHandler = ReferenceHandler.IgnoreCycles,
                    WriteIndented = true
                }), string.Empty);
            }
            catch(Exception ex)
            {
                _logger.LogError("[CreateOrderHandler] Exception: {0} - Payload: {1}", ex.ToString(), JsonSerializer.Serialize(order));
                throw new Exception(ex.ToString());
            }            

            return _mapper.Map<OrderDTO>(order);
        }
    }
}
