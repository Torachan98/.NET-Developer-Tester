export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
  discount: number;
}

export interface ProductState {
  items: Product[];
  cart: CartItem[];
  loading: boolean;
  error?: string | null;
}
