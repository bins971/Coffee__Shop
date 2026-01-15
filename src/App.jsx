import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Menu from './pages/Menu';
import './index.css';
import { CartProvider, useCart } from './context/CartContext';
import Cart from './components/Cart';
import CheckoutModal from './components/CheckoutModal';
import Receipt from './pages/Receipt';
import AdminLogin from './pages/admin/Login';
import AdminDashboard from './pages/admin/Dashboard';
import Inventory from './pages/admin/Inventory';
import POS from './pages/admin/POS';
import Orders from './pages/admin/Orders';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));

  if (!userInfo) return <Navigate to="/aurum-portal" />;
  if (allowedRoles && !allowedRoles.includes(userInfo.role)) {
    return <Navigate to="/aurum-portal" />;
  }

  return children;
};

function AppContent() {
  const { isCheckoutOpen, setIsCheckoutOpen } = useCart();
  const location = useLocation();
  const isAdminPath = location.pathname.startsWith('/admin') || location.pathname === '/aurum-portal';

  return (
    <div className="app">
      {!isAdminPath && <Navbar />}
      <Cart />
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
      />
      <main className={isAdminPath ? 'admin-main' : ''}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/order/:id" element={<Receipt />} />
          <Route path="/aurum-portal" element={<AdminLogin />} />

          <Route path="/admin/dashboard" element={
            <ProtectedRoute allowedRoles={['admin', 'manager']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />

          <Route path="/admin/inventory" element={
            <ProtectedRoute allowedRoles={['admin', 'manager', 'staff']}>
              <Inventory />
            </ProtectedRoute>
          } />

          <Route path="/admin/orders" element={
            <ProtectedRoute allowedRoles={['staff']}>
              <Orders />
            </ProtectedRoute>
          } />

          <Route path="/admin/pos" element={
            <ProtectedRoute allowedRoles={['staff']}>
              <POS />
            </ProtectedRoute>
          } />

          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      {!isAdminPath && <Footer />}
    </div>
  );
}

function App() {
  return (
    <CartProvider>
      <Router>
        <AppContent />
      </Router>
    </CartProvider>
  );
}

export default App;
