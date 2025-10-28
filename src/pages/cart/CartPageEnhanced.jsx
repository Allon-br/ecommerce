import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import {
  ShoppingBagIcon,
  ShoppingCartIcon,
  PlusIcon,
  MinusIcon,
  TrashIcon,
  ArrowLeftIcon,
  TagIcon,
  CheckIcon,
  XMarkIcon,
  ExclamationTriangleIcon,
  SparklesIcon,
  TruckIcon,
  ShieldCheckIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';
import { HeartIcon } from '@heroicons/react/24/solid';
import useCartStore from '@stores/cartStore';
import LoadingSpinner from '@components/ui/LoadingSpinner';

/**
 * Página de Carrinho Aprimorada
 * - Interface moderna e responsiva
 * - Acessibilidade WCAG 2.1 AA
 * - Notificações em tempo real
 */
const CartPage = () => {
  const navigate = useNavigate();
  const [couponCode, setCouponCode] = useState('');
  const [showCouponForm, setShowCouponForm] = useState(false);
  const [removingItems, setRemovingItems] = useState(new Set());

  const {
    items,
    updateQuantity,
    removeItem,
    clearCart
  } = useCartStore();

  const itemCount = items.length;

  // Calcular totais
  const subtotal = items.reduce((sum, item) => {
    const itemPrice = parseFloat(item.price || 0);
    const itemQty = parseInt(item.quantity || 0);
    return sum + (itemPrice * itemQty);
  }, 0);

  const discount = 0; // Implementar lógica de desconto/cupom
  const shipping = subtotal > 200 ? 0 : 15; // Frete grátis acima de R$ 200
  const total = subtotal - discount + shipping;

  const isEmpty = items.length === 0;

  /**
   * Atualiza quantidade do item
   */
  const handleUpdateQuantity = async (itemId, currentQty, increment) => {
    const newQty = currentQty + increment;
    
    if (newQty <= 0) {
      handleRemoveItem(itemId);
      return;
    }

    // Validar quantidade máxima (estoque)
    const item = items.find(i => i.id === itemId);
    if (item?.stock && newQty > item.stock) {
      toast.error(`Apenas ${item.stock} unidades disponíveis em estoque`);
      return;
    }

    try {
      updateQuantity(itemId, newQty);
      toast.success('Quantidade atualizada', { duration: 1500, icon: '✓' });
    } catch (error) {
      toast.error('Erro ao atualizar quantidade');
    }
  };

  /**
   * Remove item do carrinho
   */
  const handleRemoveItem = async (itemId) => {
    setRemovingItems(prev => new Set(prev).add(itemId));

    try {
      await removeItem(itemId);
      toast.success('Item removido do carrinho', { icon: '🗑️' });
    } catch (error) {
      toast.error('Erro ao remover item');
    } finally {
      setRemovingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(itemId);
        return newSet;
      });
    }
  };

  /**
   * Limpar carrinho completo
   */
  const handleClearCart = () => {
    if (window.confirm('⚠️ Tem certeza que deseja remover todos os itens do carrinho?')) {
      clearCart();
      toast.success('Carrinho esvaziado');
    }
  };

  /**
   * Formatar preço
   */
  const formatPrice = (price) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price || 0);
  };

  /**
   * Renderizar item do carrinho
   */
  const renderCartItem = (item, index) => {
    const isRemoving = removingItems.has(item.id);
    const itemTotal = (parseFloat(item.price) || 0) * (parseInt(item.quantity) || 0);
    const hasDiscount = item.originalPrice && item.originalPrice > item.price;
    const isOutOfStock = item.stock !== undefined && item.stock <= 0;

    return (
      <motion.div
        key={item.id}
        layout
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: isRemoving ? 0.5 : 1, y: 0 }}
        exit={{ opacity: 0, x: -100, height: 0 }}
        transition={{ duration: 0.3 }}
        className={`
          relative bg-white dark:bg-gray-800 rounded-xl border-2 
          ${isOutOfStock 
            ? 'border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-900/10' 
            : 'border-gray-200 dark:border-gray-700'
          }
          p-4 sm:p-6 shadow-sm hover:shadow-md transition-shadow
          ${isRemoving ? 'pointer-events-none' : ''}
        `}
      >
        {/* Badge de fora de estoque */}
        {isOutOfStock && (
          <div className="absolute top-2 right-2 z-10">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-600 text-white text-xs font-semibold rounded-full">
              <ExclamationTriangleIcon className="w-3.5 h-3.5" />
              Sem estoque
            </span>
          </div>
        )}

        <div className="flex gap-4 sm:gap-6">
          {/* Imagem do produto */}
          <Link
            to={`/product/${item.id}`}
            className="flex-shrink-0 group"
            aria-label={`Ver detalhes de ${item.name}`}
          >
            <div className="relative w-20 h-20 sm:w-28 sm:h-28 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700">
              <img
                src={item.image || '/placeholder-product.png'}
                alt={item.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                loading="lazy"
              />
              {hasDiscount && (
                <div className="absolute top-1 left-1 bg-green-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                  {Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)}% OFF
                </div>
              )}
            </div>
          </Link>

          {/* Informações do produto */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                {/* Nome */}
                <Link
                  to={`/product/${item.id}`}
                  className="block font-semibold text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 transition-colors text-sm sm:text-base line-clamp-2"
                >
                  {item.name}
                </Link>

                {/* Variações */}
                {item.variations && Object.keys(item.variations).length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {Object.entries(item.variations).map(([key, value]) => (
                      <span
                        key={key}
                        className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs rounded-full"
                      >
                        <span className="capitalize">{key}:</span>
                        <span className="font-medium">{value}</span>
                      </span>
                    ))}
                  </div>
                )}

                {/* Produto mensurável */}
                {item.isMeasurable && item.measurableData && (
                  <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                    <span className="font-medium">
                      {item.measurableData.selectedQuantity} {item.measurableData.unit}
                    </span>
                    {item.measurableData.pricePerUnit && (
                      <span className="ml-2 text-xs">
                        ({formatPrice(item.measurableData.pricePerUnit)}/{item.measurableData.unit})
                      </span>
                    )}
                  </div>
                )}

                {/* Preço */}
                <div className="mt-3 flex items-baseline gap-2 flex-wrap">
                  <span className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                    {formatPrice(item.price)}
                  </span>
                  {hasDiscount && (
                    <span className="text-sm text-gray-500 dark:text-gray-400 line-through">
                      {formatPrice(item.originalPrice)}
                    </span>
                  )}
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    / unidade
                  </span>
                </div>

                {/* Estoque baixo */}
                {item.stock && item.stock > 0 && item.stock <= 5 && (
                  <div className="mt-2 flex items-center gap-1.5 text-orange-600 dark:text-orange-400 text-xs">
                    <ExclamationTriangleIcon className="w-4 h-4" />
                    <span className="font-medium">Apenas {item.stock} unidades restantes</span>
                  </div>
                )}
              </div>

              {/* Botão remover (mobile/desktop) */}
              <button
                onClick={() => handleRemoveItem(item.id)}
                disabled={isRemoving}
                className="flex-shrink-0 p-2 text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-50"
                aria-label={`Remover ${item.name} do carrinho`}
                title="Remover item"
              >
                {isRemoving ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <TrashIcon className="w-5 h-5" />
                )}
              </button>
            </div>

            {/* Controles de quantidade */}
            <div className="mt-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                  Quantidade:
                </span>
                <div className="flex items-center border-2 border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden">
                  <button
                    onClick={() => handleUpdateQuantity(item.id, item.quantity, -1)}
                    disabled={isRemoving || isOutOfStock}
                    className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    aria-label="Diminuir quantidade"
                  >
                    <MinusIcon className="w-4 h-4" />
                  </button>
                  
                  <input
                    type="number"
                    min="1"
                    max={item.stock || 999}
                    value={item.quantity}
                    onChange={(e) => {
                      const newQty = parseInt(e.target.value) || 1;
                      if (newQty > 0) {
                        updateQuantity(item.id, newQty);
                      }
                    }}
                    disabled={isRemoving || isOutOfStock}
                    className="w-16 text-center font-semibold bg-transparent border-x-2 border-gray-300 dark:border-gray-600 focus:outline-none focus:bg-gray-50 dark:focus:bg-gray-700 disabled:opacity-50"
                    aria-label="Quantidade"
                  />
                  
                  <button
                    onClick={() => handleUpdateQuantity(item.id, item.quantity, 1)}
                    disabled={isRemoving || isOutOfStock || (item.stock && item.quantity >= item.stock)}
                    className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    aria-label="Aumentar quantidade"
                  >
                    <PlusIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Subtotal do item */}
              <div className="text-right">
                <div className="text-sm text-gray-600 dark:text-gray-400">Subtotal</div>
                <div className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
                  {formatPrice(itemTotal)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-6 sm:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors mb-4"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            Continuar comprando
          </button>

          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                <ShoppingCartIcon className="w-8 h-8" />
                Meu Carrinho
                {isCleaning && (
                  <span className="text-sm font-normal text-gray-500">
                    (validando...)
                  </span>
                )}
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                {itemCount === 0 
                  ? 'Seu carrinho está vazio'
                  : `${itemCount} ${itemCount === 1 ? 'item' : 'itens'} no carrinho`
                }
              </p>
            </div>

            {!isEmpty && (
              <button
                onClick={handleClearCart}
                className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
              >
                <TrashIcon className="w-4 h-4" />
                Limpar carrinho
              </button>
            )}
          </div>

          {/* Estatísticas de limpeza (dev only) */}
          {process.env.NODE_ENV === 'development' && cleaningStats.cleanCount > 0 && (
            <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg text-sm text-blue-800 dark:text-blue-200">
              <strong>🧹 Limpeza automática ativa:</strong> {cleaningStats.totalCleaned} itens fictícios removidos
              {cleaningStats.lastCleanDate && (
                <span className="ml-2">
                  (última limpeza: {cleaningStats.lastCleanDate.toLocaleTimeString()})
                </span>
              )}
            </div>
          )}
        </div>

        {isEmpty ? (
          /* Carrinho vazio */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-md mx-auto text-center py-12"
          >
            <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
              <ShoppingBagIcon className="w-12 h-12 text-gray-400 dark:text-gray-600" />
            </div>
            
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Seu carrinho está vazio
            </h2>
            
            <p className="text-gray-600 dark:text-gray-400 mb-8">
              Adicione produtos ao carrinho para continuar comprando
            </p>

            <Link
              to="/catalog"
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-lg transition-colors shadow-lg shadow-primary-600/30"
            >
              <ShoppingBagIcon className="w-5 h-5" />
              Ver produtos
            </Link>
          </motion.div>
        ) : (
          /* Carrinho com itens */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
            {/* Lista de itens */}
            <div className="lg:col-span-2 space-y-4">
              <AnimatePresence mode="popLayout">
                {items.map((item, index) => renderCartItem(item, index))}
              </AnimatePresence>
            </div>

            {/* Resumo do pedido */}
            <div className="lg:col-span-1">
              <div className="sticky top-6 space-y-4">
                {/* Card de resumo */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border-2 border-gray-200 dark:border-gray-700 p-6 shadow-lg">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                    Resumo do Pedido
                  </h2>

                  <div className="space-y-3 pb-4 border-b border-gray-200 dark:border-gray-700">
                    <div className="flex justify-between text-gray-600 dark:text-gray-400">
                      <span>Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'itens'})</span>
                      <span className="font-semibold">{formatPrice(subtotal)}</span>
                    </div>

                    {discount > 0 && (
                      <div className="flex justify-between text-green-600 dark:text-green-400">
                        <span className="flex items-center gap-1">
                          <SparklesIcon className="w-4 h-4" />
                          Desconto
                        </span>
                        <span className="font-semibold">-{formatPrice(discount)}</span>
                      </div>
                    )}

                    <div className="flex justify-between text-gray-600 dark:text-gray-400">
                      <span className="flex items-center gap-1">
                        <TruckIcon className="w-4 h-4" />
                        Frete
                      </span>
                      <span className="font-semibold">
                        {shipping === 0 ? (
                          <span className="text-green-600 dark:text-green-400">Grátis</span>
                        ) : (
                          formatPrice(shipping)
                        )}
                      </span>
                    </div>

                    {subtotal < 200 && subtotal > 0 && (
                      <div className="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg text-xs text-blue-800 dark:text-blue-200">
                        <SparklesIcon className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <span>
                          Faltam <strong>{formatPrice(200 - subtotal)}</strong> para frete grátis!
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 flex justify-between items-baseline">
                    <span className="text-lg font-semibold text-gray-900 dark:text-white">
                      Total
                    </span>
                    <span className="text-2xl sm:text-3xl font-bold text-primary-600 dark:text-primary-400">
                      {formatPrice(total)}
                    </span>
                  </div>

                  <button
                    onClick={() => navigate('/checkout')}
                    className="w-full mt-6 px-6 py-4 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-lg transition-colors shadow-lg shadow-primary-600/30 flex items-center justify-center gap-2 group"
                  >
                    Finalizar Compra
                    <ArrowRightIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </button>

                  <div className="mt-4 flex items-center justify-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                    <div className="flex items-center gap-1">
                      <ShieldCheckIcon className="w-4 h-4" />
                      <span>Compra segura</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <TruckIcon className="w-4 h-4" />
                      <span>Entrega rápida</span>
                    </div>
                  </div>
                </div>

                {/* Cupom de desconto */}
                <div className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 rounded-xl border-2 border-orange-200 dark:border-orange-800 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <TagIcon className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      Tem um cupom?
                    </h3>
                  </div>
                  <button
                    onClick={() => setShowCouponForm(!showCouponForm)}
                    className="text-sm text-orange-600 dark:text-orange-400 hover:underline"
                  >
                    {showCouponForm ? 'Esconder' : 'Aplicar cupom de desconto'}
                  </button>

                  <AnimatePresence>
                    {showCouponForm && (
                      <motion.form
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        onSubmit={(e) => {
                          e.preventDefault();
                          toast.info('Funcionalidade de cupom em desenvolvimento');
                        }}
                        className="mt-3 flex gap-2"
                      >
                        <input
                          type="text"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                          placeholder="CÓDIGO"
                          className="flex-1 px-3 py-2 rounded-lg border-2 border-orange-300 dark:border-orange-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-lg transition-colors"
                        >
                          Aplicar
                        </button>
                      </motion.form>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;
