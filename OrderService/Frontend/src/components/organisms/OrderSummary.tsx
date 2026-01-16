import { Divider } from '../atoms/Divider';
import { Price } from '../atoms/Price';
import { InfoRow } from '../molecules/InfoRow';
import { OrderItemRow } from '../molecules/OrderItemRow';
import { Order, OrderDetail } from '../../store/order/order.types';
import { OrderStatusBadge } from '../atoms/OrderStatusBandage';

type Props = {
  order: Order;
};

export const OrderSummary = ({ order }: Props) => {
  const subtotal = order.totalGross - order.totalTax - order.totalDiscount;

  return (
    <div className="rounded-2xl bg-white p-6 shadow-lg">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h3 className="text-xl font-semibold text-gray-900">
            🧾 Order Summary
          </h3>
          <p className="text-sm text-gray-500">Thank you for your purchase</p>
        </div>

        <OrderStatusBadge status={order.status} />
      </div>

      <div className="space-y-2 text-sm">
        <InfoRow label="Order ID" value={order.id} />
        <InfoRow label="Payment Method" value="Deposit" />
      </div>

      <Divider />

      <div className="overflow-hidden rounded-lg border">
        <table className="w-full border-collapse text-sm">
          <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
            <tr>
              <th className="px-1 py-1 text-center">Qty</th>
              <th className="px-4 py-3 text-center">Item</th>
              <th className="px-4 py-3 text-right">Price</th>
              <th className="px-4 py-3 text-right">Total price</th>
            </tr>
          </thead>

          <tbody className="divide-y">
            {order.orderDetails &&
              order.orderDetails.map((item: OrderDetail, index) => (
                <OrderItemRow
                  key={item.id}
                  name={item.product.name}
                  qty={item.quantity}
                  price={item.price}
                  totalPrice={item.priceTotal}
                />
              ))}
          </tbody>
        </table>
      </div>

      <Divider />

      <div className="space-y-2 text-sm">
        <div className="flex justify-between text-gray-600">
          <span>Subtotal</span>
          <Price value={subtotal} />
        </div>

        <div className="flex justify-between text-gray-600">
          <span>Discount</span>
          <Price value={order.totalDiscount} />
        </div>

        <div className="flex justify-between text-gray-600">
          <span>Tax</span>
          <Price value={order.totalTax} />
        </div>

        <Divider />

        <div className="flex justify-between text-base font-semibold">
          <span>Total</span>
          <Price value={order.totalGross} bold />
        </div>
      </div>

      <div className="mt-6 rounded-lg bg-gray-50 p-4">
        <p className="mb-1 text-xs font-medium uppercase text-gray-500">Note</p>

        <p className="break-words whitespace-pre-wrap text-sm text-gray-700">
          {order.note?.trim() || '— No note provided —'}
        </p>
      </div>
    </div>
  );
};
