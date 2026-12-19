
import { Routes, Route, Link } from 'react-router-dom';

import { AuthProvider } from '@/contexts/AuthContext';
import { Navbar } from '@/components/Navbar';

import { Home } from '@/pages/Home';
import { Login } from '@/pages/Login';
import { Register } from '@/pages/Register';
import { ProductDetail } from '@/pages/ProductDetail';
import { Cart } from '@/pages/Cart';

function NotFound() {
  return (
    <div className="container-page py-20 text-center">
      <h1 className="text-3xl font-bold">404 - Page Not Found</h1>
      <p className="mt-3 text-slate-600">
        The page you are looking for does not exist.
      </p>
      <Link
        to="/"
        className="mt-5 inline-block text-brand-600 hover:underline"
      >
        Back to Home
      </Link>
    </div>
  );
}

function CheckoutNotReady() {
  return (
    <div className="container-page py-20 text-center">
      <h1 className="text-2xl font-bold">Checkout</h1>
      <p className="mt-3 text-slate-600">
        Checkout functionality has not been implemented yet.
      </p>
      <Link
        to="/cart"
        className="mt-5 inline-block text-brand-600 hover:underline"
      >
        Return to Cart
      </Link>
    </div>
  );
}

function AppContent() {
  return (
    <>
      <Navbar />

      <main className="min-h-[calc(100vh-56px)]">
        <Routes>
          <Route path="/" element={<Home />} />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/product/:id" element={<ProductDetail />} />

          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<CheckoutNotReady />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
