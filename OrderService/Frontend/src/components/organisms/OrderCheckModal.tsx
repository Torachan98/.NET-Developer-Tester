import { useEffect, useState } from 'react';
import { Modal } from '../atoms/Modal';
import {
  Order,
  OrderDetail,
  OrderStatus,
  STATUS_AFTER_CONFIRMED,
} from '../../store/order/order.types';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faSave,
  faTimes,
  faPlus,
  faMinus,
  faUser,
  faEnvelope,
  faPhone,
  faLocationDot,
  faNoteSticky,
} from '@fortawesome/free-solid-svg-icons';

type Props = {
  orderOriginal: Order;
  orderDraft: Order;
  open: boolean;
  onClose: () => void;
  onSave?: (order: Order) => void;
};

export function OrderCheckModal({
  orderDraft,
  orderOriginal,
  open,
  onClose,
  onSave,
}: Props) {
  const [draft, setDraft] = useState<Order>(orderDraft);

  if (!orderDraft) return null;

  useEffect(() => {
    if (orderDraft && open) {
      setDraft(structuredClone(orderDraft));
    }
  }, [orderDraft, open]);

  const updateField = <K extends keyof Order>(key: K, value: Order[K]) => {
    setDraft((p) => ({ ...p, [key]: value }));
  };

  const updateQty = (id: string, qty: number, status: OrderStatus) => {
    if (qty <= 0) return;

    setDraft((p) => ({
      ...p,
      orderDetails:
        p.orderDetails != null
          ? p.orderDetails.map((d) =>
              d.id === id
                ? {
                    ...d,
                    quantity: qty,
                    priceTotal: qty * d.price,
                    status: status,
                  }
                : d,
            )
          : null,
    }));
  };

  const isConfirmed = (status?: OrderStatus) =>
    status === OrderStatus.Confirmed ||
    status === OrderStatus.Cooking ||
    status === OrderStatus.Delivering ||
    status === OrderStatus.Completed ||
    status === OrderStatus.Cancelled;

  const allowedOrderStatuses = isConfirmed(orderOriginal.status)
    ? STATUS_AFTER_CONFIRMED
    : Object.values(OrderStatus).filter((s) => s !== OrderStatus.All);

  return (
    <Modal open={open} onClose={onClose} title={`Order #${orderDraft.id}`}>
      <div className="space-y-6">
        <section>
          <h3 className="mb-3 text-sm font-semibold text-gray-700">
            Customer Information
          </h3>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              icon={faUser}
              label="Customer Name"
              disable={
                orderOriginal.status === OrderStatus.Delivering ||
                orderOriginal.status === OrderStatus.Completed ||
                orderOriginal.status === OrderStatus.Cancelled
              }
              value={draft.customerName}
              onChange={(v) => updateField('customerName', v)}
            />

            <Input
              icon={faEnvelope}
              label="Email"
              disable={
                orderOriginal.status === OrderStatus.Delivering ||
                orderOriginal.status === OrderStatus.Completed ||
                orderOriginal.status === OrderStatus.Cancelled
              }
              value={draft.email}
              onChange={(v) => updateField('email', v)}
            />

            <Input
              icon={faPhone}
              label="Phone"
              disable={
                orderOriginal.status === OrderStatus.Delivering ||
                orderOriginal.status === OrderStatus.Completed ||
                orderOriginal.status === OrderStatus.Cancelled
              }
              value={draft.phoneNumber}
              onChange={(v) => updateField('phoneNumber', v)}
            />

            <Input
              icon={faLocationDot}
              label="Address"
              disable={
                orderOriginal.status === OrderStatus.Delivering ||
                orderOriginal.status === OrderStatus.Completed ||
                orderOriginal.status === OrderStatus.Cancelled
              }
              value={draft.address}
              onChange={(v) => updateField('address', v)}
            />
          </div>
        </section>

        <section>
          <h3 className="mb-3 text-sm font-semibold text-gray-700">
            Order Items
          </h3>

          <div className="overflow-hidden rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-gray-100 text-left">
                <tr>
                  <th className="px-3 py-2">#</th>
                  <th className="px-3 py-2">Product</th>
                  <th className="px-3 py-2 text-center">Quantity</th>
                  <th className="px-3 py-2 text-right">Price</th>
                  <th className="px-3 py-2 text-right">Total</th>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                {draft.orderDetails &&
                  draft.orderDetails.map((d: OrderDetail, idx) => {
                    const qtyLocked =
                      isConfirmed(d.status) || isConfirmed(draft.status);

                    const orderDetailItemOrigin =
                      orderOriginal.orderDetails != null
                        ? orderOriginal.orderDetails[idx].status
                        : d.status;

                    const allowedDetailStatuses = isConfirmed(
                      orderDetailItemOrigin,
                    )
                      ? STATUS_AFTER_CONFIRMED
                      : Object.values(OrderStatus).filter(
                          (s) => s !== OrderStatus.All,
                        );

                    return (
                      <tr key={d.id} className="border-t">
                        <td className="px-3 py-2">{idx + 1}</td>
                        <td className="px-3 py-2">{d.product.name}</td>

                        <td className="px-3 py-2">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              disabled={qtyLocked}
                              onClick={() =>
                                updateQty(d.id, d.quantity - 1, d.status)
                              }
                              className={`rounded border px-2 py-1 ${qtyLocked ? 'opacity-40 cursor-not-allowed' : 'hover:bg-gray-100'} `}
                            >
                              <FontAwesomeIcon icon={faMinus} />
                            </button>

                            <input
                              type="number"
                              disabled={qtyLocked}
                              value={d.quantity}
                              onChange={(e) =>
                                updateQty(
                                  d.id,
                                  Number(e.target.value),
                                  d.status,
                                )
                              }
                              className="w-14 rounded border text-center disabled:bg-gray-100"
                            />

                            <button
                              disabled={qtyLocked}
                              onClick={() =>
                                updateQty(d.id, d.quantity + 1, d.status)
                              }
                              className={`rounded border px-2 py-1 ${qtyLocked ? 'opacity-40 cursor-not-allowed' : 'hover:bg-gray-100'}`}
                            >
                              <FontAwesomeIcon icon={faPlus} />
                            </button>
                          </div>
                        </td>
                        <td className="px-3 py-2 text-right font-medium">
                          ${d.price}
                        </td>
                        <td className="px-3 py-2 text-right font-medium">
                          ${d.priceTotal.toFixed(2)}
                        </td>
                        <td>
                          <div>
                            <select
                              value={d.status}
                              onChange={(e) =>
                                updateQty(
                                  d.id,
                                  d.quantity,
                                  e.target.value as OrderStatus,
                                )
                              }
                              className="w-full rounded-lg border px-3 py-2 text-sm"
                            >
                              {allowedDetailStatuses.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600">
              Order Status
            </label>
            <select
              value={draft.status}
              onChange={(e) =>
                updateField('status', e.target.value as OrderStatus)
              }
              className="w-full rounded-lg border px-3 py-2 text-sm"
            >
              {allowedOrderStatuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600">
              Note
            </label>
            <textarea
              value={orderOriginal.note}
              onChange={(e) => updateField('note', e.target.value)}
              rows={3}
              disabled={
                draft.status === OrderStatus.Delivering ||
                draft.status === OrderStatus.Completed ||
                draft.status === OrderStatus.Cancelled
              }
              className="w-full rounded-lg border px-3 py-2 text-sm resize-none"
            />
          </div>
        </section>

        {draft.status !== OrderStatus.Cancelled && (
          <div className="flex justify-end gap-3 pt-4">
            {/* <button
              onClick={onClose}
              className="flex items-center gap-2 rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600"
            >
              <FontAwesomeIcon icon={faTimes} />
              Cancel
            </button> */}

            <button
              onClick={() => onSave?.(draft)}
              className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
            >
              <FontAwesomeIcon icon={faSave} />
              Update an Order
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}

function Input({
  label,
  value,
  onChange,
  disable,
  icon,
}: {
  label: string;
  value: string;
  icon: any;
  disable: boolean;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-600">
        {label}
      </label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
          <FontAwesomeIcon icon={icon} />
        </span>
        <input
          value={value}
          disabled={disable}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-lg border py-2 pl-10 pr-3 text-sm focus:border-blue-500 focus:outline-none"
        />
      </div>
    </div>
  );
}
