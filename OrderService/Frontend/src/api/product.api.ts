import { http } from './http';
import { Product } from '../store/product/product.types';

export const getProductsApi = async (): Promise<Product[]> => {
  const res = await http.get('/product');
  return res.data.data;
};
