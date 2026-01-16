import { http } from './http';
import {
  Order,
  OrderCreated,
  OrderItemsResponse,
  OrderParams,
} from '../store/order/order.types';
import { toQueryString } from '../utility';

export const createOrderApi = async (order: OrderCreated): Promise<Order> => {
  const res = await http.post('/order', order);
  return res.data;
};

export const updateOrderStatusApi = async (order: Order): Promise<Order> => {
  const res = await http.put(`/order`, { order: order });
  return res.data;
};

export const getOrderByIdApi = async (orderId: string): Promise<Order> => {
  const res = await http.get(`/order/${orderId}`);
  return res.data;
};

export const getOrdersApi = async (
  order: OrderParams,
): Promise<OrderItemsResponse> => {
  const res = await http.get('/order', { params: { ...order } });
  return res.data;
};
