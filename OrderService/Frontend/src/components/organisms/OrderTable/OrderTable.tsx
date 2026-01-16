import { Order } from '../../../store/order/order.types';
import { OrderTableRow } from './OrderTableRow';

type Props = {
  orders: Order[];
  loading?: boolean;
  page: number;
  pageSize: number;
  renderActions?: (order: Order) => React.ReactNode;
};

export function OrderTable({
  orders,
  loading,
  page,
  pageSize,
  renderActions,
}: Props) {
  return (
    <div className="overflow-x-auto rounded-xl bg-white shadow">
      <table className="w-full text-sm">
        <thead className="bg-gray-100 text-left text-gray-600">
          <tr>
            <th className="px-4 py-3">#</th>
            <th className="px-4 py-3">Order ID</th>
            <th className="px-4 py-3">Customer</th>
            <th className="px-4 py-3">Email</th>
            <th className="px-4 py-3">Phone</th>
            <th className="px-4 py-3">Total</th>
            <th className="px-4 py-3">Status</th>
            <th></th>
          </tr>
        </thead>

        <tbody>
          {loading ? (
            <tr>
              <td colSpan={8} className="py-8 text-center text-gray-500">
                Loading orders...
              </td>
            </tr>
          ) : orders.length === 0 ? (
            <tr>
              <td colSpan={8} className="py-8 text-center text-gray-500">
                No orders found
              </td>
            </tr>
          ) : (
            orders.map((o, idx) => (
              <OrderTableRow
                key={o.id}
                order={o}
                index={(page - 1) * pageSize + idx + 1}
                renderActions={renderActions}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
