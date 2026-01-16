import { Modal } from '../atoms/Modal';
import { Order } from '../../store/order/order.types';
import { OrderSummary } from './OrderSummary';
type Props = {
  order?: Order;
  open: boolean;
  onClose: () => void;
};

export function OrderReceiptModal({ order, open, onClose }: Props) {
  if (!order) return null;

  return (
    <Modal open={open} onClose={onClose} title={`Receipt #${order.id}`}>
      <OrderSummary order={order} />
    </Modal>
  );
}
