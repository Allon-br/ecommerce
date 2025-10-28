import { Fragment } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  XMarkIcon, 
  ShoppingBagIcon,
  PlusIcon,
  MinusIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import { motion, AnimatePresence } from 'framer-motion';
import useCartStore from '@stores/cartStore';
import useAuthStore from '@stores/authStore';
import LoadingSpinner from '@components/ui/LoadingSpinner';

const CartDrawer = () => {
  const navigate = useNavigate();
  const {
    isOpen,
    closeCart,
    items,
    total,
    subtotal,
    discount,
    coupon,
    isLoading,
    updateItem,
    removeItem,
    getTotalItems,
    isEmpty
  } = useCartStore();
  const { isAuthenticated } = useAuthStore();

  const totalItems = getTotalItems();

  const handleUpdateQuantity = async (itemId, newQuantity) => {
    await updateItem(itemId, newQuantity);
  };

  const handleRemoveItem = async (itemId) => {
    await removeItem(itemId);
  };

  const handleCheckout = () => {
    closeCart();
    if (isAuthenticated) {
      navigate('/checkout');
    } else {
      navigate('/login');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={closeCart}
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.3 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white dark:bg-secondary-900 shadow-xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-secondary-200 dark:border-secondary-700">
              <div className="flex items-center space-x-2">
                <ShoppingBagIcon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                <h2 className="text-lg font-semibold text-secondary-900 dark:text-secondary-100">
                  Carrinho ({totalItems})
                </h2>
              </div>
              <button
                onClick={closeCart}
                className="p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 flex flex-col">
              {isLoading ? (
                <div className="flex-1 flex items-center justify-center">
                  <LoadingSpinner size="lg" text="Carregando carrinho..." />
                </div>
              ) : isEmpty() ? (
                /* Empty State */
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                  <ShoppingBagIcon className="w-16 h-16 text-secondary-300 dark:text-secondary-600 mb-4" />
                  <h3 className="text-lg font-medium text-secondary-900 dark:text-secondary-100 mb-2">
                    Carrinho vazio
                  </h3>
                  <p className="text-secondary-600 dark:text-secondary-400 mb-6">
                    Adicione produtos ao seu carrinho para continuar
                  </p>
                  <Link
                    to="/catalog"
                    onClick={closeCart}
                    className="btn-primary"
                  >
                    Ver Produtos
                  </Link>
                </div>
              ) : (
                <>
                  {/* Items List */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {items.map((item) => (
                      <motion.div
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="flex items-center space-x-3 p-3 bg-secondary-50 dark:bg-secondary-800 rounded-lg"
                      >
                        {/* Product Image */}
                        <div className="w-16 h-16 bg-secondary-200 dark:bg-secondary-700 rounded-lg flex items-center justify-center flex-shrink-0">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-cover rounded-lg"
                            />
                          ) : (
                            <ShoppingBagIcon className="w-6 h-6 text-secondary-400" />
                          )}
                        </div>

                        {/* Product Info */}
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium text-secondary-900 dark:text-secondary-100 truncate">
                            {item.name}
                          </h4>
                          <p className="text-sm text-primary-600 dark:text-primary-400 font-semibold">
                            R$ {item.price?.toFixed(2)}
                          </p>
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                            className="w-8 h-8 rounded-full bg-secondary-200 dark:bg-secondary-700 flex items-center justify-center hover:bg-secondary-300 dark:hover:bg-secondary-600 transition-colors"
                          >
                            <MinusIcon className="w-4 h-4" />
                          </button>
                          
                          <span className="w-8 text-center text-sm font-medium">
                            {item.quantity}
                          </span>
                          
                          <button
                            onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                            className="w-8 h-8 rounded-full bg-secondary-200 dark:bg-secondary-700 flex items-center justify-center hover:bg-secondary-300 dark:hover:bg-secondary-600 transition-colors"
                          >
                            <PlusIcon className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Remove Button */}
                        <button
                          onClick={() => handleRemoveItem(item.id)}
                          className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </motion.div>
                    ))}
                  </div>

                  {/* Summary */}
                  <div className="border-t border-secondary-200 dark:border-secondary-700 p-4 space-y-4">
                    {/* Coupon */}
                    {coupon && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-green-600 dark:text-green-400">
                          Cupom: {coupon.code}
                        </span>
                        <span className="text-green-600 dark:text-green-400 font-medium">
                          -R$ {discount?.toFixed(2)}
                        </span>
                      </div>
                    )}

                    {/* Subtotal */}
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-secondary-600 dark:text-secondary-400">
                        Subtotal
                      </span>
                      <span className="font-medium">
                        R$ {subtotal?.toFixed(2)}
                      </span>
                    </div>

                    {/* Total */}
                    <div className="flex items-center justify-between text-lg font-bold border-t border-secondary-200 dark:border-secondary-700 pt-4">
                      <span>Total</span>
                      <span className="text-primary-600 dark:text-primary-400">
                        R$ {total?.toFixed(2)}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="space-y-2">
                      <button
                        onClick={handleCheckout}
                        className="w-full btn-primary text-center block"
                      >
                        Finalizar Compra
                      </button>
                      <Link
                        to="/cart"
                        onClick={closeCart}
                        className="w-full btn-secondary text-center block"
                      >
                        Ver Carrinho Completo
                      </Link>
                    </div>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
