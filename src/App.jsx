import { useEffect } from 'react';
import { Route, Routes } from 'react-router';

import { AuthProvider } from './auth/AuthProvider';
import RequireAdmin from './auth/RequireAdmin';

import ScrollManager from './components/ScrollManager';
import PublicLayout from './layouts/PublicLayout';

import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';

import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';

function NotFoundRedirect() {
  useEffect(() => {
    window.location.replace(
      `${import.meta.env.BASE_URL}404.html`
    );
  }, []);

  return null;
}

function App() {
  return (
    <AuthProvider>
      <ScrollManager />

      <Routes>
        <Route element={<PublicLayout />}>
          <Route
            path="/"
            element={<HomePage />}
          />

          <Route
            path="/collection"
            element={<ProductsPage />}
          />

          <Route
            path="/collection/:id"
            element={<ProductDetailsPage />}
          />

          <Route
            path="/cart"
            element={<CartPage />}
          />

          <Route
            path="/checkout"
            element={<CheckoutPage />}
          />

          <Route
            path="/about"
            element={<AboutPage />}
          />

          <Route
            path="/contact"
            element={<ContactPage />}
          />
        </Route>

        <Route
          path="/admin/login"
          element={<AdminLoginPage />}
        />

        <Route element={<RequireAdmin />}>
          <Route
            path="/admin"
            element={<AdminDashboardPage />}
          />
        </Route>

        <Route
          path="*"
          element={<NotFoundRedirect />}
        />
      </Routes>
    </AuthProvider>
  );
}

export default App;