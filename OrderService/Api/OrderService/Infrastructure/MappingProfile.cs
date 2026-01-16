using AutoMapper;
using OrderService.Domain.DTOs;
using OrderService.Domain.Entities;

namespace OrderService.Infrastructure
{
    public class MappingProfile : Profile
    {
        public MappingProfile() 
        {
            CreateMap<OrderEntity, OrderDTO>()
                .ForMember(d => d.OrderDetails, opt => opt.MapFrom(s => s.OrderDetails))
                .ReverseMap();

            CreateMap<OrderDetailEntity, OrderDetailDTO>()
                .ForMember(d => d.Order, opt => opt.Ignore())
                .ForMember(p => p.Product, opt => opt.MapFrom(s => s.Product))
                .ReverseMap();

            CreateMap<ProductEntity,ProductDTO>()
                .ReverseMap();
        }
    }
}
