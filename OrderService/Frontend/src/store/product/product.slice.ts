import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Product, ProductState } from './product.types';
import { fetchProducts } from './product.thunk';

const initialState: ProductState = {
  items: [],
  cart: [],
  loading: false,
  error: null,
};

const productSlice = createSlice({
  name: 'product',
  initialState,
  reducers: {
    setProducts(state, action: PayloadAction<Product[]>) {
      state.items = action.payload;
    },
    addToCart(state, action: PayloadAction<string>) {
      const existing = state.cart.find(
        (item) => item.productId === action.payload,
      );

      if (existing) {
        existing.quantity += 1;
      } else {
        state.cart.push({
          productId: action.payload,
          quantity: 1,
          discount: 0,
        });
      }
    },
    setQuantity(
      state,
      action: PayloadAction<{ productId: string; quantity: number }>,
    ) {
      const item = state.cart.find(
        (i) => i.productId === action.payload.productId,
      );
      if (item) item.quantity = action.payload.quantity;
    },
    increaseQty(state, action: PayloadAction<string>) {
      const item = state.cart.find((i) => i.productId === action.payload);
      if (item) item.quantity += 1;
    },
    decreaseQty(state, action: PayloadAction<string>) {
      const item = state.cart.find((i) => i.productId === action.payload);
      if (item && item.quantity > 1) {
        item.quantity -= 1;
      }
    },
    removeFromCart(state, action: PayloadAction<string>) {
      state.cart = state.cart.filter((i) => i.productId !== action.payload);
    },
    clearCart(state) {
      state.cart = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchProducts.rejected, (state) => {
        state.loading = false;
        state.error = 'Failed to load products';
      });
  },
});

export const {
  setProducts,
  addToCart,
  setQuantity,
  removeFromCart,
  increaseQty,
  decreaseQty,
  clearCart,
} = productSlice.actions;

export default productSlice.reducer;
