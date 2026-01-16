import {
  increaseQty,
  decreaseQty,
  removeFromCart,
  setQuantity,
} from '../../store/product/product.slice';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { useNavigate } from 'react-router-dom';
import './Cart.scss';

export default function Cart() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { cart, items } = useAppSelector((state) => state.product);

  const cartProducts = cart.map((c) => ({
    ...c,
    product: items.find((p) => p.id === c.productId),
  }));

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <h1 className="mb-6 text-2xl font-bold">🛒 Your Cart</h1>
      <p className="text-sm text-gray-500">Step 2 of 2 · Adjust your items</p>

      <button
        onClick={() => navigate('/products')}
        className="mt-1 mb-8 flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
      >
        ← Back
      </button>

      {cartProducts.length === 0 && (
        <p className="text-gray-500">Your cart is empty</p>
      )}

      <div className="space-y-4">
        {cartProducts.map(({ product, quantity }) =>
          product ? (
            <div
              className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-4 rounded-xl bg-white p-4 shadow-sm"
              key={product.id}
            >
              <div className="min-w-0">
                <h3 className="truncate font-semibold text-gray-800">
                  {product.name}
                </h3>
                <p className="text-sm text-gray-500">${product.price}</p>
              </div>

              <div className="flex w-[140px] items-center justify-center gap-2">
                <button
                  className="h-8 w-8 rounded-full border text-gray-700 hover:bg-gray-100"
                  onClick={() => dispatch(decreaseQty(product.id))}
                >
                  −
                </button>

                <input
                  type="number"
                  min={0}
                  max={100}
                  value={quantity}
                  className="h-8 w-12 rounded border text-center text-sm"
                  onChange={(e) => {
                    const value = Number(e.target.value);

                    if (Number.isNaN(value)) return;

                    const clamped = Math.min(100, Math.max(0, value));

                    dispatch(
                      setQuantity({
                        productId: product.id,
                        quantity: clamped,
                      }),
                    );
                  }}
                />

                <button
                  className="h-8 w-8 rounded-full border text-gray-700 hover:bg-gray-100"
                  onClick={() => dispatch(increaseQty(product.id))}
                >
                  +
                </button>
              </div>

              <div className="w-[90px] text-center font-semibold text-gray-800">
                ${(product.price * quantity).toFixed(2)}
              </div>

              <button
                className="text-sm font-medium text-red-500 hover:underline"
                onClick={() => dispatch(removeFromCart(product.id))}
              >
                Remove
              </button>
            </div>
          ) : null,
        )}
      </div>

      {cartProducts.length > 0 && (
        <div className="mt-8 flex justify-end">
          <button
            className="rounded-lg bg-green-600 px-6 py-2 font-semibold text-white hover:bg-green-700"
            onClick={() => navigate('/checkout')}
          >
            Continue to Checkout
          </button>
        </div>
      )}
    </div>
  );
}
