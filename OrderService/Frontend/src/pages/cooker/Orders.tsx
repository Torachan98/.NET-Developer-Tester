import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchOrders, updateOrderStatus } from '../../store/order/order.thunk';
import { Order, OrderStatus } from '../../store/order/order.types';
import { OrderReceiptModal } from '../../components/organisms/ReceiptModal';
import { OrderTable } from '../../components/organisms/OrderTable/OrderTable';
import { OrderTableHeader } from '../../components/organisms/OrderTable/OrderTableHeader';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { OrderCheckModal } from '../../components/organisms/OrderCheckModal';
export default function OrderHistory() {
  const dispatch = useAppDispatch();
  const { list, loading, pageNum, pageSize, totalRecords } = useAppSelector(
    (state) => state.order,
  );

  const totalPages = Math.ceil(totalRecords / pageSize);

  const [page, setPage] = useState(1);
  const [orderId, setOrderId] = useState('');
  const [status, setStatus] = useState<OrderStatus | undefined>(undefined);
  const [selectedOrder, setSelectedOrder] = useState<Order>();
  const [openModal, setOpenModal] = useState(false);

  useEffect(() => {
    dispatch(
      fetchOrders({
        pageNum: page,
        pageSize: 10,
        customerName: undefined,
        email: undefined,
        status: undefined,
        address: undefined,
        orderId: undefined,
      }),
    );

    setSelectedOrder(undefined);
  }, [dispatch]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">📦 Orders</h1>
        <p className="text-sm text-gray-500">
          View and manage your previous orders
        </p>
      </div>

      <OrderTableHeader
        search={orderId}
        status={status}
        onSearchChange={setOrderId}
        onStatusChange={setStatus}
        onApply={() =>
          dispatch(
            fetchOrders({
              pageNum: page,
              pageSize: 10,
              email: undefined,
              customerName: undefined,
              address: undefined,
              status: status || undefined,
              orderId: orderId || undefined,
            }),
          )
        }
      />

      <OrderTable
        orders={list}
        loading={loading}
        page={pageNum}
        pageSize={pageSize}
        renderActions={(order) => (
          <div className="flex flex-row justify-around">
            <button
              className="rounded-md bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-700"
              onClick={() => {
                setSelectedOrder(order);
                setOpenModal(true);
              }}
            >
              <FontAwesomeIcon icon={'eye'} /> Review
            </button>
          </div>
        )}
      />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-sm text-gray-500">
          Showing {(pageNum - 1) * pageSize + 1} –{' '}
          {Math.min(pageNum * pageSize, totalRecords)} of {totalRecords}
        </span>

        <div className="flex items-center gap-2">
          <button
            disabled={pageNum === 1}
            onClick={() => setPage(pageNum - 1)}
            className="rounded-lg border px-3 py-1 text-sm disabled:opacity-40"
          >
            Prev
          </button>

          <span className="text-sm font-medium">
            {pageNum} / {totalPages}
          </span>

          <button
            disabled={pageNum >= totalPages}
            onClick={() => setPage(pageNum + 1)}
            className="rounded-lg border px-3 py-1 text-sm disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>

      {selectedOrder && (
        <OrderCheckModal
          open={openModal}
          orderDraft={selectedOrder}
          orderOriginal={selectedOrder}
          onClose={() => setOpenModal(false)}
          onSave={async (order) => {
            await dispatch(updateOrderStatus(order));
            setOpenModal(false);
          }}
        />
      )}
    </div>
  );
}
