import { AnimatePresence, motion } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Product } from '../../store/product/product.types';
import { Backdrop } from '../atoms/Backdrop';

type Props = {
  product: Product | null;
  onClose: () => void;
  onAddToCart: () => void;
};

export function ProductDetailSheet({ product, onClose, onAddToCart }: Props) {
  return (
    <AnimatePresence>
      {product && (
        <>
          <Backdrop onClick={onClose} />

          <motion.div
            className="
              fixed bottom-0 left-0 right-0 z-50
              max-h-[90vh]
              rounded-t-2xl bg-white p-4
            "
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-gray-300" />

            <button
              onClick={onClose}
              className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
            >
              <FontAwesomeIcon icon="xmark" size="lg" />
            </button>

            <img
              src="https://emdoi.vn/wp-content/uploads/2025/07/sushi-vu-pham-ham-0.webp"
              alt={product.name}
              className="h-52 rounded-xl object-cover"
            />

            <h2 className="mt-4 text-xl font-bold">{product.name}</h2>

            <p className="mt-1 text-2xl text-green-600">${product.price}</p>

            <p className="mt-3 text-sm text-gray-600 line-clamp-4">
              {product.description}
            </p>

            <button
              onClick={onAddToCart}
              className="mt-6 w-full rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700"
            >
              Add to Cart
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
