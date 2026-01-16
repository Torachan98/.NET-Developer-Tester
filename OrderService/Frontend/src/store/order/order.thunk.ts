import { createAsyncThunk } from '@reduxjs/toolkit';
import {
  createOrderApi,
  getOrderByIdApi,
  getOrdersApi,
  updateOrderStatusApi,
} from '../../api/order.api';
import {
  Order,
  OrderCreated,
  OrderItemsResponse,
  OrderParams,
} from './order.types';

export const fetchOrders = createAsyncThunk<OrderItemsResponse, OrderParams>(
  'order/getAll',
  async (orderParams) => {
    return await getOrdersApi(orderParams);
  },
);

export const fetchOrderById = createAsyncThunk<Order, string>(
  'order/getById',
  async (orderId) => {
    return await getOrderByIdApi(orderId);
  },
);

export const createOrder = createAsyncThunk<Order, OrderCreated>(
  'order/create',
  async (order) => {
    return await createOrderApi(order);
  },
);

export const updateOrderStatus = createAsyncThunk<Order, Order>(
  'order/updateStatus',
  async (order) => {
    return await updateOrderStatusApi(order);
  },
);
