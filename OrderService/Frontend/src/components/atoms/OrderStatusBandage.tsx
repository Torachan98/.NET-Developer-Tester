import { OrderStatus } from '../../store/order/order.types';

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const map: Record<OrderStatus, string> = {
    [OrderStatus.Pending]: 'bg-yellow-100 text-yellow-700',
    [OrderStatus.Completed]: 'bg-green-100 text-green-700',
    [OrderStatus.Cancelled]: 'bg-red-100 text-red-700',
    [OrderStatus.Confirmed]: 'bg-blue-100 text-blue-700',
    [OrderStatus.All]: '',
    [OrderStatus.Created]: 'bg-orange-100 text-orange-700',
    [OrderStatus.Cooking]: 'bg-[#63e6be]-100 text-[#63e6be]-700',
    [OrderStatus.Delivering]: 'bg-gray-100 text-gray-700',
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${map[status]}`}
    >
      {status}
    </span>
  );
}
