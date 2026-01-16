import { Product } from '../../store/product/product.types';

type Props = {
  product: Product;
  isInCart: boolean;
  onClick: () => void;
  onAddToCart: () => void;
};

export function ProductCard({
  product,
  isInCart,
  onClick,
  onAddToCart,
}: Props) {
  return (
    <div
      onClick={onClick}
      className="flex cursor-pointer flex-col overflow-hidden rounded-xl border bg-white shadow-sm transition hover:shadow-md"
    >
      <div className="h-40 w-full overflow-hidden">
        <img
          src="https://emdoi.vn/wp-content/uploads/2025/07/sushi-vu-pham-ham-0.webp"
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
        />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-1 text-base font-semibold text-gray-900">
          {product.name}
        </h3>

        <p className="mt-1 text-lg font-bold text-green-600">
          ${product.price}
        </p>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onAddToCart();
          }}
          disabled={isInCart}
          className={`mt-auto w-full rounded-lg py-2 text-sm font-semibold transition ${
            isInCart
              ? 'cursor-not-allowed bg-green-100 text-green-700'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          {isInCart ? 'Added ✓' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}
