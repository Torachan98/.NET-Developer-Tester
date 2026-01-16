import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Order, OrderState, OrderStatus } from './order.types';
import {
  createOrder,
  fetchOrderById,
  fetchOrders,
  updateOrderStatus,
} from './order.thunk';
import { Mu } from 'react-flags-select';

const initialState: OrderState = {
  list: [],
  orderItem: null,
  loading: false,
  error: null,
  pageNum: 1,
  pageSize: 10,
  totalRecords: 0,
};

const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(fetchOrders.pending, (state) => {
        state.error = null;
        state.loading = true;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload.data;
        state.pageNum = action.payload.pageNum;
        state.pageSize = action.payload.pageSize;
        state.totalRecords = action.payload.totalRecords;
      })
      .addCase(fetchOrders.rejected, (state) => {
        state.error = 'Cannot fetch fetchOrders';
        state.loading = false;
      })

      .addCase(fetchOrderById.pending, (state) => {
        state.error = null;
        state.loading = true;
      })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.loading = false;
        state.orderItem = null;
        state.orderItem = action.payload;
      })
      .addCase(fetchOrderById.rejected, (state) => {
        state.loading = false;
        state.error = 'Cannot fetch OrderById';
      })

      .addCase(createOrder.fulfilled, (state, action) => {
        state.orderItem = null;
        state.orderItem = action.payload;
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        const idx = state.list.findIndex((o) => o.id === action.payload.id);
        if (idx !== -1) {
          state.list[idx] = action.payload;
        }
      });
  },
});

export const {} = orderSlice.actions;
export default orderSlice.reducer;
