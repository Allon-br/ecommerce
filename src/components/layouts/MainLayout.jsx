import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Header from '@components/common/Header';
import Footer from '@components/common/Footer';
import CartDrawer from '@components/cart/CartDrawer';
import useCartStore from '@stores/cartStore';

const MainLayout = ({ children }) => {
  const { isOpen: isCartOpen } = useCartStore();

  return (
    <div className="min-h-screen flex flex-col bg-secondary-50 dark:bg-secondary-900 transition-colors duration-300">
      {/* Header */}
      <Header />
      
      {/* Main Content */}
      <main className="flex-1 relative">
        {children || <Outlet />}
      </main>
      
      {/* Footer */}
      <Footer />
      
      {/* Cart Drawer */}
      <CartDrawer />
      
      {/* Overlay para mobile quando cart está aberto */}
      {isCartOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => useCartStore.getState().closeCart()}
        />
      )}
    </div>
  );
};

export default MainLayout;
