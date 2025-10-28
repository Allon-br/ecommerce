import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShoppingBagIcon,
  PlusIcon,
  MinusIcon,
  TrashIcon,
  ArrowLeftIcon,
  TagIcon,
  CheckIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import useCartStore from '@stores/cartStore';
import useAuthStore from '@stores/authStore';
import LoadingSpinner from '@components/ui/LoadingSpinner';

const CartPage = () => {
  const navigate = useNavigate();
  const [couponCode, setCouponCode] = useState('');
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  const [showCouponForm, setShowCouponForm] = useState(false);

  const {
    items,
    subtotal,
    discount,
    total,
    coupon,
    isLoading,
    isEmpty,
    updateItem,
    removeItem,
    clearCart,
    applyCoupon,
    removeCoupon,
    fetchCart
  } = useCartStore();

  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const handleUpdateQuantity = async (itemId, newQuantity) => {
    if (newQuantity <= 0) {
      await removeItem(itemId);
    } else {
      await updateItem(itemId, newQuantity);
    }
  };

  const handleRemoveItem = async (itemId) => {
    await removeItem(itemId);
  };

  const handleClearCart = async () => {
    if (window.confirm('Tem certeza que deseja limpar o carrinho?')) {
      await clearCart();
    }
  };

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    setIsApplyingCoupon(true);
    const result = await applyCoupon(couponCode.trim());
    setIsApplyingCoupon(false);

    if (result.success) {
      setCouponCode('');
      setShowCouponForm(false);
    }
  };

  const handleRemoveCoupon = async () => {
    await removeCoupon();
  };

  const handleCheckout = () => {
    if (isAuthenticated) {
      navigate('/checkout');
    } else {
      navigate('/login?redirect=/checkout');
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-secondary-50 dark:bg-secondary-900">
        <div className="container-app py-8">
          <div className="text-center py-20">
            <LoadingSpinner size="lg" />
            <p className="mt-4 text-secondary-600 dark:text-secondary-400">
              Carregando carrinho...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (isEmpty()) {
    return (
      <div className="min-h-screen bg-secondary-50 dark:bg-secondary-900">
        <div className="container-app py-8">
          <div className="text-center py-20">
            <ShoppingBagIcon className="w-24 h-24 text-secondary-300 dark:text-secondary-600 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100 mb-4">
              Seu carrinho está vazio
            </h2>
            <p className="text-secondary-600 dark:text-secondary-400 mb-8">
              Adicione produtos ao seu carrinho para continuar
            </p>
            <Link
              to="/catalog"
              className="btn-primary inline-flex items-center space-x-2"
            >
              <ShoppingBagIcon className="w-5 h-5" />
              <span>Ver Produtos</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-900">
      <div className="container-app py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors"
            >
              <ArrowLeftIcon className="w-6 h-6" />
            </button>
            <h1 className="text-3xl font-bold text-secondary-900 dark:text-secondary-100">
              Meu Carrinho
            </h1>
            <span className="bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-200 px-3 py-1 rounded-full text-sm font-medium">
              {items.length} {items.length === 1 ? 'item' : 'itens'}
            </span>
          </div>
          
          {items.length > 0 && (
            <button
              onClick={handleClearCart}
              className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 font-medium transition-colors"
            >
              Limpar Carrinho
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items List */}
          <div className="lg:col-span-2">
            <div className="space-y-4">
              <AnimatePresence>
                {items.map((item) => (
                  <motion.div
                    key={item.id || item.productId || item.idvariacaoproduto}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="card p-6"
                  >
                    <div className="flex items-center space-x-4">
                      {/* Product Image */}
                      <div className="w-20 h-20 bg-secondary-200 dark:bg-secondary-700 rounded-lg flex items-center justify-center flex-shrink-0">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover rounded-lg"
                          />
                        ) : (
                          <ShoppingBagIcon className="w-8 h-8 text-secondary-400" />
                        )}
                      </div>

                      {/* Product Info */}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold text-secondary-900 dark:text-secondary-100 mb-1">
                          {item.name}
                        </h3>
                        <p className="text-primary-600 dark:text-primary-400 font-bold text-xl">
                          {formatPrice(item.price)}
                        </p>
                        {item.attributes && (
                          <div className="mt-2 text-sm text-secondary-600 dark:text-secondary-400">
                            {Object.entries(item.attributes).map(([key, value]) => (
                              <span key={key} className="mr-2">
                                <span className="font-medium">{key}:</span> {value}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center space-x-2 bg-secondary-100 dark:bg-secondary-700 rounded-lg p-1">
                          <button
                            onClick={() => handleUpdateQuantity(item.id || item.productId || item.idvariacaoproduto, item.quantity - 1)}
                            className="w-8 h-8 rounded-md bg-white dark:bg-secondary-600 flex items-center justify-center hover:bg-secondary-100 dark:hover:bg-secondary-500 transition-colors"
                          >
                            <MinusIcon className="w-4 h-4" />
                          </button>
                          
                          <span className="w-12 text-center font-semibold">
                            {item.quantity}
                          </span>
                          
                          <button
                            onClick={() => handleUpdateQuantity(item.id || item.productId || item.idvariacaoproduto, item.quantity + 1)}
                            className="w-8 h-8 rounded-md bg-white dark:bg-secondary-600 flex items-center justify-center hover:bg-secondary-100 dark:hover:bg-secondary-500 transition-colors"
                          >
                            <PlusIcon className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Remove Button */}
                        <button
                          onClick={() => handleRemoveItem(item.id || item.productId || item.idvariacaoproduto)}
                          className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                        >
                          <TrashIcon className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-8">
              <h2 className="text-xl font-bold text-secondary-900 dark:text-secondary-100 mb-6">
                Resumo do Pedido
              </h2>

              {/* Coupon Section */}
              <div className="mb-6">
                {coupon ? (
                  <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <TagIcon className="w-5 h-5 text-green-600 dark:text-green-400" />
                        <span className="text-green-800 dark:text-green-200 font-medium">
                          {coupon.code}
                        </span>
                      </div>
                      <button
                        onClick={handleRemoveCoupon}
                        className="text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300"
                      >
                        <XMarkIcon className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                      Desconto de {coupon.type === 'percentage' ? `${coupon.value}%` : formatPrice(coupon.value)}
                    </p>
                  </div>
                ) : (
                  <div>
                    {!showCouponForm ? (
                      <button
                        onClick={() => setShowCouponForm(true)}
                        className="w-full text-left text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-medium transition-colors"
                      >
                        + Adicionar cupom de desconto
                      </button>
                    ) : (
                      <form onSubmit={handleApplyCoupon} className="space-y-3">
                        <div className="flex space-x-2">
                          <input
                            type="text"
                            value={couponCode}
                            onChange={(e) => setCouponCode(e.target.value)}
                            placeholder="Código do cupom"
                            className="flex-1 input-field"
                            disabled={isApplyingCoupon}
                          />
                          <button
                            type="submit"
                            disabled={isApplyingCoupon || !couponCode.trim()}
                            className="btn-primary px-4 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isApplyingCoupon ? (
                              <LoadingSpinner size="sm" />
                            ) : (
                              <CheckIcon className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowCouponForm(false)}
                          className="text-sm text-secondary-500 hover:text-secondary-700 dark:hover:text-secondary-300"
                        >
                          Cancelar
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>

              {/* Totals */}
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-secondary-600 dark:text-secondary-400">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                
                {discount > 0 && (
                  <div className="flex justify-between text-green-600 dark:text-green-400">
                    <span>Desconto</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}
                
                <div className="border-t border-secondary-200 dark:border-secondary-700 pt-3">
                  <div className="flex justify-between text-lg font-bold text-secondary-900 dark:text-secondary-100">
                    <span>Total</span>
                    <span className="text-primary-600 dark:text-primary-400">
                      {formatPrice(total)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-3">
                <button
                  onClick={handleCheckout}
                  className="w-full btn-primary text-center py-3 text-lg font-semibold"
                >
                  Finalizar Compra
                </button>
                
                <Link
                  to="/catalog"
                  className="w-full btn-secondary text-center block py-3"
                >
                  Continuar Comprando
                </Link>
              </div>

              {/* Security Info */}
              <div className="mt-6 pt-6 border-t border-secondary-200 dark:border-secondary-700">
                <div className="flex items-center space-x-2 text-sm text-secondary-500 dark:text-secondary-400">
                  <CheckIcon className="w-4 h-4 text-green-500" />
                  <span>Compra 100% segura</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-secondary-500 dark:text-secondary-400 mt-1">
                  <CheckIcon className="w-4 h-4 text-green-500" />
                  <span>Entrega rápida</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
