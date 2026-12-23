/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { ToastStack } from './components/ToastStack';
import { QuickViewModal } from './components/QuickViewModal';
import { AssistantDrawer } from './components/AssistantDrawer';
import { OfflineIndicator } from './components/PWAControls';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { AccountPage } from './pages/AccountPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

const AppRouter: React.FC = () => {
  const { route } = useStore();

  const renderPage = () => {
    switch (route.page) {
      case 'home':
        return <HomePage key="home" />;
      case 'shop':
        return (
          <CatalogPage
            key={`shop-${route.query || ''}-${route.tab || ''}`}
            initialQuery={route.query}
            initialTab={route.tab}
          />
        );
      case 'category':
        return <CatalogPage key={`cat-${route.slug}`} categorySlug={route.slug} />;
      case 'product':
        return <ProductDetailPage key={`prod-${route.id}`} productId={route.id} />;
      case 'cart':
        return <CartPage key="cart" />;
      case 'checkout':
        return <CheckoutPage key="checkout" />;
      case 'order-confirmation':
        return (
          <OrderConfirmationPage
            key={`order-${route.orderNumber}`}
            orderNumber={route.orderNumber}
          />
        );
      case 'account':
        return <AccountPage key={`account-${route.tab || 'profile'}`} initialTab={route.tab} />;
      case 'admin':
        return <AdminDashboardPage key={`admin-${route.tab || 'overview'}`} initialTab={route.tab} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#080808] text-[#f5f2ea]">
      <OfflineIndicator />
      <Navbar />
      <main className="flex-1 animate-fade-up">{renderPage()}</main>
      <Footer />
      <CartDrawer />
      <QuickViewModal />
      <AssistantDrawer />
      <ToastStack />
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <AppRouter />
    </StoreProvider>
  );
}
