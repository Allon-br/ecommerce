import { motion } from 'framer-motion';
import { ShoppingBagIcon, TagIcon, TruckIcon } from '@heroicons/react/24/outline';

/**
 * OrderSummary
 * 
 * Resumo do pedido com totais e informações
 */

const OrderSummary = ({ 
  items = [], 
  shippingCost = 0, 
  discount = 0,
  className = '',
  compact = false 
}) => {
  /**
   * Calcular subtotal
   */
  const subtotal = items.reduce((sum, item) => {
    return sum + (item.price * (item.quantity || 1));
  }, 0);

  /**
   * Calcular total
   */
  const total = subtotal + shippingCost - discount;

  /**
   * Formatar preço
   */
  const formatPrice = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  /**
   * Renderizar item do carrinho
   */
  const renderCartItem = (item) => (
    <div key={item.id} className="flex gap-3">
      {/* Imagem */}
      <div className="flex-shrink-0">
        <img
          src={item.image || item.imagem}
          alt={item.name}
          className="w-16 h-16 object-cover rounded-lg border border-gray-200 dark:border-gray-700"
        />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-medium text-gray-900 dark:text-white line-clamp-2">
          {item.name}
        </h4>
        
        {/* Variações ou dados mensuráveis */}
        {item.isMeasurable && item.measurableData ? (
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
            {item.measurableData.displayText} · {formatPrice(item.measurableData.pricePerUnit)}/{item.measurableData.baseUnit}
          </p>
        ) : item.variations && Object.keys(item.variations).length > 0 ? (
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
            {Object.values(item.variations).join(' · ')}
          </p>
        ) : null}

        <div className="flex items-center justify-between mt-2">
          <span className="text-xs text-gray-500 dark:text-gray-400">
            Qtd: {item.quantity || 1}
          </span>
          <span className="text-sm font-semibold text-gray-900 dark:text-white">
            {formatPrice(item.price * (item.quantity || 1))}
          </span>
        </div>
      </div>
    </div>
  );

  if (compact) {
    return (
      <div className={`p-4 bg-gray-50 dark:bg-gray-800 rounded-lg ${className}`}>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">
              Subtotal ({items.length} {items.length === 1 ? 'item' : 'itens'})
            </span>
            <span className="font-medium text-gray-900 dark:text-white">
              {formatPrice(subtotal)}
            </span>
          </div>

          {shippingCost > 0 && (
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Frete</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {formatPrice(shippingCost)}
              </span>
            </div>
          )}

          {discount > 0 && (
            <div className="flex justify-between text-green-600 dark:text-green-400">
              <span>Desconto</span>
              <span className="font-medium">-{formatPrice(discount)}</span>
            </div>
          )}

          <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
            <div className="flex justify-between">
              <span className="font-semibold text-gray-900 dark:text-white">Total</span>
              <span className="text-xl font-bold text-primary-600 dark:text-primary-400">
                {formatPrice(total)}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-800/20">
        <div className="flex items-center gap-2">
          <ShoppingBagIcon className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Resumo do Pedido
          </h3>
        </div>
      </div>

      {/* Items */}
      <div className="p-4">
        <div className="space-y-4 max-h-64 overflow-y-auto custom-scrollbar">
          {items.map(renderCartItem)}
        </div>
      </div>

      {/* Totais */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700 space-y-3">
        {/* Subtotal */}
        <div className="flex justify-between text-sm">
          <span className="text-gray-600 dark:text-gray-400">
            Subtotal ({items.length} {items.length === 1 ? 'item' : 'itens'})
          </span>
          <span className="font-medium text-gray-900 dark:text-white">
            {formatPrice(subtotal)}
          </span>
        </div>

        {/* Frete */}
        {shippingCost > 0 ? (
          <div className="flex justify-between text-sm">
            <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
              <TruckIcon className="w-4 h-4" />
              <span>Frete</span>
            </div>
            <span className="font-medium text-gray-900 dark:text-white">
              {formatPrice(shippingCost)}
            </span>
          </div>
        ) : (
          <div className="flex justify-between text-sm">
            <div className="flex items-center gap-1.5 text-green-600 dark:text-green-400">
              <TruckIcon className="w-4 h-4" />
              <span>Frete</span>
            </div>
            <span className="font-semibold text-green-600 dark:text-green-400">
              GRÁTIS
            </span>
          </div>
        )}

        {/* Desconto */}
        {discount > 0 && (
          <div className="flex justify-between text-sm">
            <div className="flex items-center gap-1.5 text-green-600 dark:text-green-400">
              <TagIcon className="w-4 h-4" />
              <span>Desconto</span>
            </div>
            <span className="font-semibold text-green-600 dark:text-green-400">
              -{formatPrice(discount)}
            </span>
          </div>
        )}

        {/* Total */}
        <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-center">
            <span className="text-base font-semibold text-gray-900 dark:text-white">
              Total
            </span>
            <motion.span
              key={total}
              initial={{ scale: 1.1 }}
              animate={{ scale: 1 }}
              className="text-2xl font-bold text-primary-600 dark:text-primary-400"
            >
              {formatPrice(total)}
            </motion.span>
          </div>
        </div>

        {/* Parcelamento (se aplicável) */}
        {total > 0 && (
          <div className="text-center text-xs text-gray-500 dark:text-gray-400">
            ou até 10x de {formatPrice(total / 10)} sem juros
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderSummary;
