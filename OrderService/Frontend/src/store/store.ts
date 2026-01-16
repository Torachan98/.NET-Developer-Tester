import { configureStore } from '@reduxjs/toolkit';
import productSlice from './product/product.slice';
import orderSlice from './order/order.slice';
import authSlice from './auth/auth.slice';

export const store = configureStore({
  reducer: {
    product: productSlice,
    order: orderSlice,
    auth: authSlice,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
