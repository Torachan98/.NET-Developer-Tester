import { createAsyncThunk } from '@reduxjs/toolkit';
import { getProductsApi } from '../../api/product.api';
import { Product } from './product.types';

export const fetchProducts = createAsyncThunk<Product[]>(
  'product/fetchProducts',
  async () => {
    return await getProductsApi();
  },
);
