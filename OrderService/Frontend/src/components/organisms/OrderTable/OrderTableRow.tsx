import { Order } from '../../../store/order/order.types';
import { OrderStatusBadge } from '../../atoms/OrderStatusBandage';

type Props = {
  order: Order;
  index: number;
  renderActions?: (order: Order) => React.ReactNode;
};

export function OrderTableRow({ order, index, renderActions }: Props) {
  return (
    <tr className="border-t hover:bg-gray-50 transition">
      <td className="px-4 py-3">{index}</td>
      <td className="px-4 py-3 font-medium">{order.id}</td>
      <td className="px-4 py-3">{order.customerName}</td>
      <td className="px-4 py-3">{order.email}</td>
      <td className="px-4 py-3">{order.phoneNumber}</td>
      <td className="px-4 py-3 font-semibold">${order.totalGross}</td>
      <td className="px-4 py-3">
        <OrderStatusBadge status={order.status} />
      </td>
      <td className="px-4 py-3 text-center">{renderActions?.(order)}</td>
    </tr>
  );
}
