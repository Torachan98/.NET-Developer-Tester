import { useState } from 'react';
import { FormField } from '../../components/molecules/FormField';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { useNavigate } from 'react-router-dom';
import { createOrder, fetchOrderById } from '../../store/order/order.thunk';
import { clearCart } from '../../store/product/product.slice';
import { OrderCreated } from '../../store/order/order.types';
import { jwtDecode } from 'jwt-decode';

interface FormState {
  name: string;
  phone: string;
  email: string;
  address: string;
  note: string;
}

export default function Checkout() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const { cart } = useAppSelector((state) => state.product);
  const { loading, error } = useAppSelector((state) => state.order);
  const { token } = useAppSelector((state) => state.auth);
  const user = jwtDecode<{
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  }>(token);

  const [form, setForm] = useState<FormState>({
    name: user.firstName + ' ' + user.lastName,
    phone: user.phone,
    email: user.email,
    address: '',
    note: '',
  });

  const [errors, setErrors] = useState<Partial<FormState>>({});

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const newErrors: Partial<FormState> = {};

    if (!form.name.trim()) newErrors.name = 'Name is required';
    if (!form.phone.trim()) newErrors.phone = 'Phone number is required';
    if (!form.email.trim()) newErrors.email = 'Email is required';
    if (!form.address.trim()) newErrors.address = 'Address is required';

    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = 'Invalid email format';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const payload: OrderCreated = {
      customerName: form.name,
      phoneNumber: form.phone,
      email: form.email,
      address: form.address,
      note: form.note,
      orderDetails: cart,
    };

    try {
      const res = await dispatch(createOrder(payload)).unwrap();
      dispatch(clearCart());
      navigate(`/order-success/${res.id}`, { replace: true });
    } catch {
      // error already handled in redux
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="rounded-xl bg-white p-6 shadow-sm">
        <h1 className="mb-2 text-2xl font-bold text-gray-800">
          🧾 Checkout Information
        </h1>

        <button
          onClick={() => navigate('/cart')}
          className="mb-8 flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          ← Back to Cart
        </button>

        {error && (
          <div className="mb-4 rounded-lg bg-red-100 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <FormField
            label="Full Name"
            name="name"
            value={form.name}
            error={errors.name}
            onChange={handleChange}
            required
          />

          <FormField
            label="Phone Number"
            name="phone"
            value={form.phone}
            error={errors.phone}
            onChange={handleChange}
            required
          />

          <FormField
            label="Email"
            name="email"
            type="email"
            value={form.email}
            error={errors.email}
            onChange={handleChange}
            required
          />

          <FormField
            label="Address"
            name="address"
            value={form.address}
            error={errors.address}
            onChange={handleChange}
            required
          />

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Note (optional)
            </label>
            <textarea
              name="note"
              value={form.note}
              onChange={handleChange}
              rows={3}
              className="w-full rounded-lg border px-3 py-2 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full rounded-lg py-3 font-semibold text-white transition
              ${
                loading
                  ? 'cursor-not-allowed bg-gray-400'
                  : 'bg-green-600 hover:bg-green-700'
              }
            `}
          >
            {loading ? 'Placing Order...' : 'Place Order'}
          </button>
        </form>
      </div>
    </div>
  );
}
