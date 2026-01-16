import { InfoRow } from '../molecules/InfoRow';
import { Divider } from '../atoms/Divider';
import { Order } from '../../store/order/order.types';

export function CustomerInfo({ order }: { order: Order }) {
  return (
    <div className="rounded-xl bg-white p-4 shadow-sm">
      <h3 className="mb-2 font-semibold text-gray-800">Customer Information</h3>

      <InfoRow label="Name" value={order.customerName} />
      <InfoRow label="Phone" value={order.phoneNumber} />
      <InfoRow label="Email" value={order.email} />
      <InfoRow label="Address" value={order.address} />

      {order.note && (
        <>
          <Divider />
          <InfoRow label="Note" value={order.note} />
        </>
      )}
    </div>
  );
}
