import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchOrderById } from '../../store/order/order.thunk';
import { OrderSuccessLayout } from '../../components/templates/OrderSuccessLayout';
import { OrderSummary } from '../../components/organisms/OrderSummary';
import { OrderSuccessPanel } from '../../components/organisms/OrderSuccessPanel';

export default function OrderSuccessPage() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const { orderItem } = useAppSelector((s) => s.order);

  useEffect(() => {
    if (id) dispatch(fetchOrderById(id));
  }, [id, dispatch]);

  if (!orderItem) return;

  if (
    orderItem.orderDetails !== null &&
    orderItem.orderDetails.find((s) => s.product == null)
  )
    return;

  return (
    <OrderSuccessLayout>
      <OrderSummary order={orderItem} />
      <OrderSuccessPanel />
    </OrderSuccessLayout>
  );
}
