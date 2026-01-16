import { Routes, Route } from 'react-router-dom';
import Products from './pages/buyer/Products';
import CookerOrders from './pages/cooker/Orders';
import ShipperLayout from './pages/shipper/Billing';
import Cart from './pages/cart/Cart';
import Checkout from './pages/cart/Checkout';
import AuthPage from './pages/auth/AuthPage';
import OrderSuccess from './pages/buyer/OrderSuccess';

import RoleGuard from './components/templates/RoleGuard';
import AppBootstrap from './components/templates/AppBootstrap';
import { AppLayout } from './components/templates/AppLayout';
import OrderHistory from './pages/buyer/OrderHistory';

export default function App() {
  return (
    <div>
      <AppBootstrap>
        <Routes>
          <Route path="/" element={<AuthPage />} />
          <Route element={<AppLayout />}>
            <Route element={<RoleGuard allow={['Guest']} />}>
              <Route path="/products" element={<Products />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/orders-history" element={<OrderHistory />} />
              <Route path="/order-success/:id" element={<OrderSuccess />} />
            </Route>
            <Route element={<RoleGuard allow={['Administrator']} />}>
              <Route path="/orders" element={<CookerOrders />} />
            </Route>
          </Route>
          <Route path="/403" element={<div>Denied</div>} />
        </Routes>
      </AppBootstrap>
    </div>
  );
}
