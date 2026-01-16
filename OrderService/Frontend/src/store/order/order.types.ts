import { Product } from '../product/product.types';

export enum OrderStatus {
  All = '',
  Created = 'Created',
  Pending = 'Pending',
  Confirmed = 'Confirmed',
  Cooking = 'Cooking',
  Delivering = 'Delivering',
  Completed = 'Completed',
  Cancelled = 'Cancelled',
}

export const STATUS_AFTER_CONFIRMED: OrderStatus[] = [
  OrderStatus.Cooking,
  OrderStatus.Delivering,
  OrderStatus.Completed,
  OrderStatus.Cancelled,
];

export interface OrderItem {
  productId: string;
  quantity: number;
}

export interface Order {
  id: string;
  customerName: string;
  address: string;
  phoneNumber: string;
  email: string;
  totalPrice: number;
  totalDiscount: number;
  totalTax: number;
  totalNet: number;
  totalGross: number;
  status: OrderStatus;
  note: string;
  orderDetails: OrderDetail[] | null;
}

export interface OrderCreated {
  customerName: string;
  address: string;
  phoneNumber: string;
  email: string;
  note: string;
  orderDetails: OrderDetailCreated[];
}

export interface OrderDetailCreated {
  productId: string;
  quantity: number;
  discount: number;
}

export interface OrderDetail {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  price: number;
  tax: number;
  priceTotal: number;
  discount: number;
  status: OrderStatus;
  product: Product;
}

export interface OrderState {
  list: Order[];
  orderItem: Order | null;
  loading: boolean;
  error: string | null;
  pageNum: number;
  pageSize: number;
  totalRecords: number;
}

export interface OrderParams {
  pageNum: number;
  pageSize: number;
  customerName: string | undefined;
  email: string | undefined;
  address: string | undefined;
  orderId: string | undefined;
  status: OrderStatus | undefined;
}

export interface OrderItemsResponse {
  data: Order[];
  pageNum: number;
  pageSize: number;
  totalRecords: number;
}
