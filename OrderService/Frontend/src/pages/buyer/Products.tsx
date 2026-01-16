import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchProducts } from '../../store/product/product.thunk';
import { addToCart } from '../../store/product/product.slice';
import { Product } from '../../store/product/product.types';
import { ProductDetailSheet } from '../../components/organisms/ProductDetailSheet';
import { ProductCard } from '../../components/molecules/ProductCard';

export default function Products() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const { items, cart, loading, error } = useAppSelector(
    (state) => state.product,
  );

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">🍽️ Select Foods</h1>
          <p className="text-sm text-gray-500">
            Step 1 of 2 · Choose your items
          </p>
        </div>

        <button
          onClick={() => navigate('/cart')}
          disabled={cart.length === 0}
          className={`rounded-lg px-5 py-2 text-sm font-semibold transition
            ${
              cart.length === 0
                ? 'cursor-not-allowed bg-gray-300 text-gray-600'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }
          `}
        >
          Jump to Cart ({cart.length})
        </button>
      </div>

      {loading && (
        <div className="py-12 text-center text-gray-500">
          Loading products...
        </div>
      )}

      {error && (
        <div className="rounded-md bg-red-100 p-4 text-red-700">{error}</div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="py-12 text-center text-gray-500">
          No products available
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {items.map((product) => {
          const isInCart = cart.some((s) => s.productId === product.id);

          return (
            <ProductCard
              key={product.id}
              product={product}
              isInCart={isInCart}
              onClick={() => setSelectedProduct(product)}
              onAddToCart={() => dispatch(addToCart(product.id))}
            />
          );
        })}
      </div>

      <ProductDetailSheet
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={() => {
          if (selectedProduct) {
            dispatch(addToCart(selectedProduct.id));
            setSelectedProduct(null);
          }
        }}
      />

      {cart.length > 0 && (
        <div className="fixed bottom-4 left-4 right-4 sm:hidden">
          <button
            onClick={() => navigate('/cart')}
            className="w-full rounded-xl bg-blue-600 py-3 text-center font-semibold text-white shadow-lg"
          >
            Continue ({cart.length})
          </button>
        </div>
      )}
    </div>
  );
}
