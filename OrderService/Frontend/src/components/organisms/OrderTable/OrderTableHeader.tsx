import { OrderStatus } from '../../../store/order/order.types';
import { IconInput } from '../../atoms/IconInput';

type Props = {
  search: string;
  status?: OrderStatus;
  onSearchChange: (v: string) => void;
  onStatusChange: (v?: OrderStatus) => void;
  onApply: () => void;
};

export function OrderTableHeader({
  search,
  status,
  onSearchChange,
  onStatusChange,
  onApply,
}: Props) {
  return (
    <div className="grid grid-cols-1 gap-4 rounded-xl bg-white p-4 shadow sm:grid-cols-3">
      <IconInput
        placeholder="Order ID"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        className="rounded-lg border px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
        icon={'search'}
      />

      <select
        value={status}
        onChange={(e) =>
          onStatusChange(
            e.target.value === '' ? undefined : (e.target.value as OrderStatus),
          )
        }
        className="rounded-lg border px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
      >
        <option value="">All Status</option>
        {Object.values(OrderStatus)
          .filter((s) => s !== '')
          .map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
      </select>

      <button
        onClick={onApply}
        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
      >
        Apply Filters
      </button>
    </div>
  );
}
