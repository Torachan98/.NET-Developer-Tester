type Props = {
  name: string;
  qty: number;
  price: number;
  totalPrice: number;
};

export const OrderItemRow = ({ name, qty, price, totalPrice }: Props) => (
  <tr className="border-none">
    <td className="px-1 py-2 text-sm text-center text-gray-700">{qty} x</td>
    <td className="px-3 py-2 text-sm font-medium text-gray-800 break-words">
      {name}
    </td>
    <td className="px-3 py-2 text-sm text-right font-semibold text-gray-900">
      ${price.toFixed(2)}
    </td>
    <td className="px-3 py-2 text-sm text-right font-semibold text-gray-900">
      ${totalPrice.toFixed(2)}
    </td>
  </tr>
);
