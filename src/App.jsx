import { useEffect } from 'react';
import { Route, Routes } from 'react-router';

import ScrollManager from './components/ScrollManager';
import PublicLayout from './layouts/PublicLayout';

import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';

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
    <>
      <ScrollManager />

      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />

          <Route path="/collection" element={<ProductsPage />} />

          <Route path="/collection/:id" element={<ProductDetailsPage />} />

          <Route path="/cart" element={<CartPage />} />

          <Route path="/checkout" element={<CheckoutPage />} />

          <Route path="/about" element={<AboutPage />} />

          <Route path="/contact" element={<ContactPage />} />
        </Route>

        <Route path="*" element={<NotFoundRedirect />} />
      </Routes>
    </>
  );
}

export default App;