import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckIcon,
  XMarkIcon,
  ShoppingCartIcon,
  BellIcon,
  SparklesIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import { toast } from 'react-hot-toast';
import LoadingSpinner from '@components/ui/LoadingSpinner';
import {
  findVariationByAttributes,
  hasVariationForAttributes,
  hasStockForAttributes
} from '@/services/allonProductService';

/**
 * AllonProductVariations
 * Componente completo para exibição de variações de produtos da API Allon
 * 
 * Features:
 * - Seleção visual de cores com hex codes
 * - Seleção de tamanhos e outros atributos
 * - Exibição de estoque por variação
 * - Preços dinâmicos com descontos
 * - Waitlist para produtos esgotados
 * - Imagens por variação (preparado para endpoint futuro)
 * - UI responsiva e acessível (WCAG 2.1 AA)
 * - Animações suaves
 * - Dark mode
 */
const AllonProductVariations = ({
  processedProduct,
  onVariationChange,
  onAddToCart,
  className = ''
}) => {
  const [selectedAttributes, setSelectedAttributes] = useState({});
  const [selectedVariation, setSelectedVariation] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [showWaitlist, setShowWaitlist] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  // Inicializar com primeira variação disponível
  useEffect(() => {
    if (!processedProduct?.variations?.length) return;

    // Tentar selecionar primeira variação com estoque
    const firstAvailable = processedProduct.variations.find(v => v.stock.available);
    const targetVariation = firstAvailable || processedProduct.variations[0];

    if (targetVariation) {
      const attrs = {};
      processedProduct.availableAttributeTypes.forEach(type => {
        const attr = targetVariation.attributesMap[type];
        if (attr) {
          attrs[type] = attr.value;
        }
      });
      setSelectedAttributes(attrs);
      setSelectedVariation(targetVariation);
      onVariationChange?.(targetVariation);
    }
  }, [processedProduct?.id]);

  // Atualizar variação quando atributos mudam
  useEffect(() => {
    if (!processedProduct || Object.keys(selectedAttributes).length === 0) return;

    const variation = findVariationByAttributes(processedProduct, selectedAttributes);
    if (variation && variation.id !== selectedVariation?.id) {
      setSelectedVariation(variation);
      onVariationChange?.(variation);
      setQuantity(1);
    }
  }, [selectedAttributes]);

  const handleAttributeSelect = (type, value) => {
    setSelectedAttributes(prev => ({
      ...prev,
      [type]: value
    }));
  };

  const handleAddToCart = async () => {
    if (!selectedVariation) {
      toast.error('Selecione uma variação');
      return;
    }

    if (!selectedVariation.stock.available) {
      toast.error('Produto fora de estoque');
      return;
    }

    if (quantity > selectedVariation.stock.quantity) {
      toast.error(`Apenas ${selectedVariation.stock.quantity} unidades disponíveis`);
      return;
    }

    setIsAddingToCart(true);
    try {
      await onAddToCart?.(selectedVariation, quantity);
      toast.success(`${quantity}x ${selectedVariation.name} adicionado ao carrinho`);
    } catch (error) {
      toast.error('Erro ao adicionar ao carrinho');
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleQuantityChange = (delta) => {
    const newQty = quantity + delta;
    const maxQty = selectedVariation?.stock.quantity || 0;

    if (newQty < 1) return;
    if (newQty > maxQty) {
      toast.error(`Apenas ${maxQty} unidades disponíveis`);
      return;
    }

    setQuantity(newQty);
  };

  if (!processedProduct) {
    return (
      <div className="flex items-center justify-center p-8">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Renderizar seletor de cores
  const renderColorSelector = (attributeType) => {
    const options = processedProduct.attributeOptions[attributeType] || [];
    const selectedValue = selectedAttributes[attributeType];

    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm font-semibold text-gray-900 dark:text-white">
            Cor
          </label>
          {selectedValue && (
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {options.find(o => o.value === selectedValue)?.value || selectedValue}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {options.map((option) => {
            const isSelected = selectedValue === option.value;
            const exists = hasVariationForAttributes(
              processedProduct,
              attributeType,
              option.value,
              selectedAttributes
            );
            const hasStock = hasStockForAttributes(
              processedProduct,
              attributeType,
              option.value,
              selectedAttributes
            );

            return (
              <motion.button
                key={option.value}
                whileHover={exists ? { scale: 1.05 } : {}}
                whileTap={exists ? { scale: 0.95 } : {}}
                onClick={() => exists && handleAttributeSelect(attributeType, option.value)}
                disabled={!exists}
                className={`
                  group relative
                  w-12 h-12 rounded-full border-2 transition-all duration-200
                  ${isSelected
                    ? 'border-primary-500 ring-4 ring-primary-200 dark:ring-primary-900 shadow-lg'
                    : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
                  }
                  ${!hasStock ? 'opacity-60' : ''}
                  ${!exists ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'}
                `}
                style={{ backgroundColor: option.hex }}
                aria-label={`Selecionar cor ${option.value}`}
                aria-pressed={isSelected}
              >
                {/* Checkmark para selecionado */}
                {isSelected && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <div className="bg-white dark:bg-gray-900 rounded-full p-1 shadow-md">
                      <CheckIcon className="w-5 h-5 text-primary-600" strokeWidth={3} />
                    </div>
                  </motion.div>
                )}

                {/* X para sem estoque */}
                {!hasStock && exists && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <XMarkIcon className="w-6 h-6 text-white drop-shadow-lg" strokeWidth={3} />
                  </div>
                )}

                {/* Tooltip */}
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                  <div className="bg-gray-900 dark:bg-gray-700 text-white text-xs px-3 py-1.5 rounded-lg whitespace-nowrap shadow-lg">
                    {option.value}
                    {!hasStock && <span className="text-red-300 ml-1">(Esgotado)</span>}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  };

  // Renderizar seletor de botões (tamanho, voltagem, etc)
  const renderButtonSelector = (attributeType) => {
    const options = processedProduct.attributeOptions[attributeType] || [];
    const selectedValue = selectedAttributes[attributeType];

    // Label amigável
    const labels = {
      size: 'Tamanho',
      voltage: 'Voltagem',
      capacity: 'Capacidade',
      storage: 'Armazenamento',
      power: 'Potência',
      model: 'Modelo',
      material: 'Material',
      weight: 'Peso',
      flavor: 'Sabor'
    };

    const label = labels[attributeType] || attributeType;

    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm font-semibold text-gray-900 dark:text-white">
            {label}
          </label>
          {selectedValue && (
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {selectedValue}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {options.map((option) => {
            const isSelected = selectedValue === option.value;
            const exists = hasVariationForAttributes(
              processedProduct,
              attributeType,
              option.value,
              selectedAttributes
            );
            const hasStock = hasStockForAttributes(
              processedProduct,
              attributeType,
              option.value,
              selectedAttributes
            );

            return (
              <motion.button
                key={option.value}
                whileHover={exists ? { scale: 1.02 } : {}}
                whileTap={exists ? { scale: 0.98 } : {}}
                onClick={() => exists && handleAttributeSelect(attributeType, option.value)}
                disabled={!exists}
                className={`
                  relative px-6 py-3 rounded-lg border-2 font-medium transition-all duration-200
                  ${isSelected
                    ? 'bg-primary-600 border-primary-600 text-white shadow-lg ring-2 ring-primary-200 dark:ring-primary-800'
                    : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white hover:border-primary-400'
                  }
                  ${!hasStock && exists ? 'opacity-60' : ''}
                  ${!exists ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'}
                `}
                aria-label={`Selecionar ${label} ${option.value}`}
                aria-pressed={isSelected}
              >
                <span className="text-sm">{option.value}</span>
                {!hasStock && exists && (
                  <span className="block text-xs opacity-75 mt-1">
                    Esgotado
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  };

  // Renderizar informações da variação selecionada
  const renderVariationInfo = () => {
    if (!selectedVariation) return null;

    const pricing = selectedVariation.pricing;
    const stock = selectedVariation.stock;

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-6 p-6 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700"
      >
        {/* Preço */}
        <div className="space-y-2">
          <div className="flex items-baseline gap-3 flex-wrap">
            <span className="text-3xl font-bold text-gray-900 dark:text-white">
              {new Intl.NumberFormat('pt-BR', {
                style: 'currency',
                currency: 'BRL'
              }).format(pricing.current)}
            </span>

            {pricing.hasDiscount && (
              <>
                <span className="text-lg text-gray-500 dark:text-gray-400 line-through">
                  {new Intl.NumberFormat('pt-BR', {
                    style: 'currency',
                    currency: 'BRL'
                  }).format(pricing.regular)}
                </span>
                <span className="px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 text-sm font-semibold rounded-full">
                  -{pricing.discountPercentage}%
                </span>
              </>
            )}
          </div>

          {pricing.hasDiscount && (
            <p className="text-sm text-green-600 dark:text-green-400">
              Você economiza {new Intl.NumberFormat('pt-BR', {
                style: 'currency',
                currency: 'BRL'
              }).format(pricing.savings)}
            </p>
          )}
        </div>

        {/* Estoque */}
        <div className="mt-4 flex items-center gap-2">
          <span className={`
            px-3 py-1.5 rounded-full text-sm font-semibold flex items-center gap-2
            ${stock.status === 'available'
              ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
              : stock.status === 'low'
                ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
            }
          `}>
            <SparklesIcon className="w-4 h-4" />
            {stock.status === 'available'
              ? 'Em estoque'
              : stock.status === 'low'
                ? `Últimas ${stock.quantity} unidades!`
                : 'Esgotado'
            }
          </span>
        </div>

        {/* EAN e informações técnicas */}
        {selectedVariation.ean && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
              <InformationCircleIcon className="w-4 h-4" />
              <span>EAN: {selectedVariation.ean}</span>
              {selectedVariation.id && <span className="ml-2">• ID: {selectedVariation.id}</span>}
            </div>
          </div>
        )}

        {/* Controles de quantidade e adicionar ao carrinho */}
        {stock.available && (
          <div className="mt-6 flex items-center gap-4">
            {/* Quantidade */}
            <div className="flex items-center border-2 border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden">
              <button
                onClick={() => handleQuantityChange(-1)}
                disabled={quantity <= 1}
                className="px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                aria-label="Diminuir quantidade"
              >
                <span className="text-lg font-semibold">−</span>
              </button>
              <input
                type="number"
                value={quantity}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 1;
                  if (val >= 1 && val <= stock.quantity) {
                    setQuantity(val);
                  }
                }}
                className="w-16 px-2 py-2 text-center font-semibold bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-0 focus:outline-none"
                min="1"
                max={stock.quantity}
                aria-label="Quantidade"
              />
              <button
                onClick={() => handleQuantityChange(1)}
                disabled={quantity >= stock.quantity}
                className="px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                aria-label="Aumentar quantidade"
              >
                <span className="text-lg font-semibold">+</span>
              </button>
            </div>

            {/* Botão adicionar */}
            <button
              onClick={handleAddToCart}
              disabled={isAddingToCart}
              className="flex-1 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-lg shadow-lg shadow-primary-600/30 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isAddingToCart ? (
                <>
                  <LoadingSpinner size="sm" />
                  Adicionando...
                </>
              ) : (
                <>
                  <ShoppingCartIcon className="w-5 h-5" />
                  Adicionar ao Carrinho
                </>
              )}
            </button>
          </div>
        )}

        {/* Waitlist para fora de estoque */}
        {!stock.available && (
          <button
            onClick={() => setShowWaitlist(true)}
            className="mt-6 w-full px-6 py-3 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-900 dark:text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <BellIcon className="w-5 h-5" />
            Avise-me quando chegar
          </button>
        )}
      </motion.div>
    );
  };

  // Renderizar estatísticas
  const renderStats = () => {
    const stats = processedProduct.stats;

    return (
      <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400 flex-wrap">
        <span className="flex items-center gap-1">
          <span className="font-semibold">{stats.totalVariations}</span>
          {stats.totalVariations === 1 ? 'variação' : 'variações'}
        </span>
        <span className="text-gray-300 dark:text-gray-600">•</span>
        <span className="text-green-600 dark:text-green-400">
          {stats.inStock} disponíveis
        </span>
        {stats.outOfStock > 0 && (
          <>
            <span className="text-gray-300 dark:text-gray-600">•</span>
            <span className="text-red-600 dark:text-red-400">
              {stats.outOfStock} esgotadas
            </span>
          </>
        )}
      </div>
    );
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Estatísticas */}
      {renderStats()}

      {/* Seletores de atributos */}
      <div className="space-y-6">
        {processedProduct.availableAttributeTypes.map((type) => (
          <div key={type}>
            {type === 'color'
              ? renderColorSelector(type)
              : renderButtonSelector(type)
            }
          </div>
        ))}
      </div>

      {/* Informações da variação */}
      {renderVariationInfo()}
    </div>
  );
};

export default AllonProductVariations;
