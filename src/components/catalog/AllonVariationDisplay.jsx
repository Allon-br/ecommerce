import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CheckIcon, 
  XMarkIcon, 
  BellAlertIcon,
  TagIcon,
  SparklesIcon,
  CubeIcon
} from '@heroicons/react/24/outline';
import { toast } from 'react-hot-toast';
import WaitlistModal from './WaitlistModal';
import useAllonVariationStore from '@stores/allonVariationStore';
import {
  findVariationByAttributes,
  variationExistsForAttributes,
  hasStockForAttributes,
  getBestPrice,
  hasDiscount,
  getDiscountPercentage
} from '@/services/allonVariationService';

/**
 * Componente completo para exibição e seleção de variações de produtos Allon
 * Exibe TODAS as variações, incluindo as sem estoque
 */
const AllonVariationDisplay = ({
  variationData,
  productName,
  onVariationChange,
  className = '',
  showImages = true,
  initialSelection = null
}) => {
  const [selectedAttributes, setSelectedAttributes] = useState({});
  const [selectedVariation, setSelectedVariation] = useState(null);
  const [isWaitlistModalOpen, setIsWaitlistModalOpen] = useState(false);
  const [waitlistVariation, setWaitlistVariation] = useState(null);

  const { isInWaitlist, preferences } = useAllonVariationStore();

  // Inicializar seleção
  useEffect(() => {
    if (!variationData?.variations?.length) return;

    if (initialSelection) {
      setSelectedAttributes(initialSelection);
      const variation = findVariationByAttributes(variationData, initialSelection);
      if (variation) {
        setSelectedVariation(variation);
        onVariationChange?.(variation);
      }
      return;
    }

    // Auto-selecionar primeira variação com estoque (se preferência ativa)
    if (preferences.autoSelectFirstAvailable) {
      const firstWithStock = variationData.variations.find(v => v.stock > 0 && v.isActive);
      const firstVar = firstWithStock || variationData.variations[0];

      if (firstVar?.attributes) {
        const attrs = {};
        Object.entries(firstVar.attributes).forEach(([key, attr]) => {
          attrs[key] = attr.value;
        });
        setSelectedAttributes(attrs);
        setSelectedVariation(firstVar);
        onVariationChange?.(firstVar);
      }
    }
  }, [variationData?.variations?.length]);

  // Atualizar variação quando atributos mudam
  useEffect(() => {
    if (!variationData?.variations?.length) return;
    if (Object.keys(selectedAttributes).length === 0) return;

    const matchingVar = findVariationByAttributes(variationData, selectedAttributes);
    if (matchingVar && matchingVar.id !== selectedVariation?.id) {
      setSelectedVariation(matchingVar);
      onVariationChange?.(matchingVar);
    }
  }, [selectedAttributes]);

  const handleAttributeChange = (attributeType, value) => {
    setSelectedAttributes(prev => ({
      ...prev,
      [attributeType]: value
    }));
  };

  const handleOpenWaitlist = (variation) => {
    setWaitlistVariation(variation);
    setIsWaitlistModalOpen(true);
  };

  // Renderizar seletor de cores
  const renderColorSelector = (attributeType, options) => {
    const currentValue = selectedAttributes[attributeType];

    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="block font-semibold text-gray-900 dark:text-white text-sm">
            {variationData.attributes[attributeType].label}
          </label>
          {currentValue && (
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {options.find(opt => opt.value === currentValue)?.label || currentValue}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2.5">
          {options.map((option) => {
            const isSelected = currentValue === option.value;
            const exists = variationExistsForAttributes(variationData, attributeType, option.value, selectedAttributes);
            const hasStock = hasStockForAttributes(variationData, attributeType, option.value, selectedAttributes);
            const inWaitlist = !hasStock && selectedVariation && isInWaitlist(selectedVariation.id, 'user@example.com');

            // Sempre exibir, mesmo sem estoque (seguindo requisito)
            if (!exists && !preferences.showOutOfStock) return null;

            return (
              <motion.button
                key={option.value}
                whileHover={{ scale: exists ? 1.08 : 1 }}
                whileTap={{ scale: exists ? 0.95 : 1 }}
                onClick={() => exists && handleAttributeChange(attributeType, option.value)}
                disabled={!exists}
                className={`
                  relative group
                  w-12 h-12 rounded-full border-2 transition-all duration-200
                  ${isSelected
                    ? 'border-primary-500 ring-4 ring-primary-200 dark:ring-primary-800 shadow-lg scale-110'
                    : exists
                      ? 'border-gray-300 dark:border-gray-600 hover:border-gray-400 hover:shadow-md'
                      : 'border-gray-200 dark:border-gray-700'
                  }
                  ${!hasStock && exists ? 'opacity-60' : ''}
                  ${!exists ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'}
                `}
                style={{ 
                  backgroundColor: option.color || '#6B7280',
                  ...(option.color && { boxShadow: isSelected ? `0 4px 14px ${option.color}40` : 'none' })
                }}
                title={`${option.label}${!hasStock && exists ? ' - Fora de estoque' : ''}`}
              >
                {/* Checkmark para selecionado */}
                {isSelected && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <div className="bg-white dark:bg-gray-900 rounded-full p-1 shadow-lg">
                      <CheckIcon className="w-5 h-5 text-primary-500" strokeWidth={3} />
                    </div>
                  </motion.div>
                )}

                {/* X para sem estoque */}
                {!hasStock && exists && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="bg-black/40 backdrop-blur-sm rounded-full p-1">
                      <XMarkIcon className="w-6 h-6 text-white drop-shadow-lg" strokeWidth={3} />
                    </div>
                  </div>
                )}

                {/* Badge de lista de espera */}
                {!hasStock && exists && inWaitlist && (
                  <div className="absolute -top-1 -right-1 bg-yellow-500 rounded-full p-0.5">
                    <BellAlertIcon className="w-3 h-3 text-white" />
                  </div>
                )}

                {/* Tooltip */}
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 whitespace-nowrap">
                  <div className="bg-gray-900 dark:bg-gray-700 text-white text-xs px-3 py-1.5 rounded-lg shadow-xl">
                    <div className="font-semibold">{option.label}</div>
                    {!hasStock && exists && (
                      <div className="text-red-300 text-[10px] mt-0.5">Fora de estoque</div>
                    )}
                    {inWaitlist && (
                      <div className="text-yellow-300 text-[10px] mt-0.5">Na lista de espera</div>
                    )}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  };

  // Renderizar seletor de botões (tamanho, modelo, etc)
  const renderButtonSelector = (attributeType, options) => {
    const currentValue = selectedAttributes[attributeType];

    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="block font-semibold text-gray-900 dark:text-white text-sm">
            {variationData.attributes[attributeType].label}
          </label>
          {currentValue && (
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {options.find(opt => opt.value === currentValue)?.label || currentValue}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {options.map((option) => {
            const isSelected = currentValue === option.value;
            const exists = variationExistsForAttributes(variationData, attributeType, option.value, selectedAttributes);
            const hasStock = hasStockForAttributes(variationData, attributeType, option.value, selectedAttributes);

            // Sempre exibir
            if (!exists && !preferences.showOutOfStock) return null;

            return (
              <motion.button
                key={option.value}
                whileHover={{ scale: exists ? 1.03 : 1 }}
                whileTap={{ scale: exists ? 0.97 : 1 }}
                onClick={() => exists && handleAttributeChange(attributeType, option.value)}
                disabled={!exists}
                className={`
                  relative px-5 py-2.5 rounded-lg border-2 font-semibold text-sm min-w-[70px]
                  transition-all duration-200
                  ${isSelected
                    ? 'bg-primary-600 border-primary-600 text-white shadow-lg ring-4 ring-primary-200 dark:ring-primary-800'
                    : exists
                      ? 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white hover:border-primary-400 hover:shadow-md'
                      : 'bg-gray-100 dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-600'
                  }
                  ${!hasStock && exists ? 'opacity-70' : ''}
                  ${!exists ? 'cursor-not-allowed' : 'cursor-pointer'}
                `}
              >
                <span className="relative z-10">{option.label}</span>
                
                {!hasStock && exists && (
                  <span className="block text-[10px] mt-0.5 font-normal opacity-80">
                    Esgotado
                  </span>
                )}

                {/* Linha diagonal para sem estoque */}
                {!hasStock && exists && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-full h-0.5 bg-red-400 dark:bg-red-500 rotate-12 opacity-50" />
                  </div>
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

    const bestPrice = getBestPrice(selectedVariation);
    const discount = hasDiscount(selectedVariation);
    const discountPercent = getDiscountPercentage(selectedVariation);
    const isOutOfStock = selectedVariation.stock === 0;

    return (
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedVariation.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="mt-6 p-5 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-xl border-2 border-gray-200 dark:border-gray-700"
        >
          {/* Preço */}
          {preferences.showPrices && bestPrice > 0 && (
            <div className="mb-4">
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="text-3xl font-bold text-gray-900 dark:text-white">
                  {new Intl.NumberFormat('pt-BR', {
                    style: 'currency',
                    currency: 'BRL'
                  }).format(bestPrice)}
                </span>

                {discount && (
                  <>
                    <span className="text-lg text-gray-500 dark:text-gray-400 line-through">
                      {new Intl.NumberFormat('pt-BR', {
                        style: 'currency',
                        currency: 'BRL'
                      }).format(selectedVariation.originalPrice)}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 rounded-full text-sm font-bold">
                      <SparklesIcon className="w-4 h-4" />
                      -{discountPercent}%
                    </span>
                  </>
                )}
              </div>

              {bestPrice !== selectedVariation.price && (
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  💰 Melhor preço disponível
                </p>
              )}
            </div>
          )}

          {/* Status de Estoque */}
          {preferences.showStock && (
            <div className="flex items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-2">
                <CubeIcon className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Estoque:</span>
              </div>
              
              <span className={`
                inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold
                ${selectedVariation.stock > 10
                  ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                  : selectedVariation.stock > 0
                    ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                    : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                }
              `}>
                {selectedVariation.stock > 10 ? (
                  <>✓ Disponível</>
                ) : selectedVariation.stock > 0 ? (
                  <>{selectedVariation.stock} {selectedVariation.stock === 1 ? 'unidade' : 'unidades'}</>
                ) : (
                  <>✗ Fora de estoque</>
                )}
              </span>
            </div>
          )}

          {/* SKU */}
          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mb-4">
            <TagIcon className="w-4 h-4" />
            <span>SKU: {selectedVariation.ean}</span>
          </div>

          {/* Botão Lista de Espera */}
          {isOutOfStock && preferences.showWaitlistButton && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleOpenWaitlist(selectedVariation)}
              className="w-full px-4 py-3 bg-yellow-500 hover:bg-yellow-600 text-white font-semibold rounded-lg transition-colors shadow-lg shadow-yellow-500/30 flex items-center justify-center gap-2"
            >
              <BellAlertIcon className="w-5 h-5" />
              {isInWaitlist(selectedVariation.id, 'user@example.com') 
                ? 'Você está na lista de espera'
                : 'Avise-me quando disponível'
              }
            </motion.button>
          )}

          {/* Badges adicionais */}
          <div className="flex flex-wrap gap-2 mt-3">
            {selectedVariation.isActive && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-md text-xs font-medium">
                ✓ Ativo
              </span>
            )}
            {selectedVariation.brand && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 rounded-md text-xs font-medium">
                {selectedVariation.brand}
              </span>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    );
  };

  if (!variationData?.hasVariations) {
    return null;
  }

  return (
    <div className={`space-y-5 ${className}`}>
      {/* Estatísticas */}
      <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
        <span>
          <strong className="text-gray-900 dark:text-white">{variationData.totalVariations}</strong> variações
        </span>
        <span className="text-green-600 dark:text-green-400">
          <strong>{variationData.availableVariations}</strong> disponíveis
        </span>
        {variationData.outOfStockVariations > 0 && (
          <span className="text-red-600 dark:text-red-400">
            <strong>{variationData.outOfStockVariations}</strong> esgotadas
          </span>
        )}
      </div>

      {/* Seletores de Atributos */}
      {variationData.attributeTypes.map((attrType) => {
        const attribute = variationData.attributes[attrType];
        
        return (
          <div key={attrType}>
            {attribute.displayType === 'color' ? (
              renderColorSelector(attrType, attribute.options)
            ) : (
              renderButtonSelector(attrType, attribute.options)
            )}
          </div>
        );
      })}

      {/* Informações da Variação Selecionada */}
      {renderVariationInfo()}

      {/* Modal de Lista de Espera */}
      <WaitlistModal
        isOpen={isWaitlistModalOpen}
        onClose={() => setIsWaitlistModalOpen(false)}
        variation={waitlistVariation}
        productName={productName}
      />
    </div>
  );
};

export default AllonVariationDisplay;
