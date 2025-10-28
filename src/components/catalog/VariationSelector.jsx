import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { 
  findVariationByAttributes, 
  hasStockForAttributes, 
  variationExistsForAttributes 
} from '@services/allonVariationService';

/**
 * Componente Profissional de Seleção de Variações
 * Inspirado na Amazon - Suporta cor, tamanho e múltiplos atributos
 */
const VariationSelector = ({ 
  product, 
  selectedVariation,
  onVariationChange, 
  className = '',
  compact = false,
  showStock = true,
  showPrice = true
}) => {
  const [selectedAttributes, setSelectedAttributes] = useState({});

  // Inicializar atributos selecionados
  useEffect(() => {
    if (!product?.variations?.length) return;

    if (selectedVariation && selectedVariation.attributes) {
      // Converter estrutura de atributos para formato simples
      const attrs = {};
      Object.entries(selectedVariation.attributes).forEach(([key, attr]) => {
        attrs[key] = attr.value;
      });
      setSelectedAttributes(attrs);
    } else {
      // Selecionar primeira variação com estoque ou primeira disponível
      const firstWithStock = product.variations.find(v => v.stock > 0);
      const firstVar = firstWithStock || product.variations[0];
      
      if (firstVar && firstVar.attributes) {
        const attrs = {};
        Object.entries(firstVar.attributes).forEach(([key, attr]) => {
          attrs[key] = attr.value;
        });
        setSelectedAttributes(attrs);
        onVariationChange?.(firstVar);
      }
    }
  }, [product?.idproduto]);

  // Atualizar variação quando atributos mudam
  useEffect(() => {
    if (!product?.variations?.length) return;
    if (Object.keys(selectedAttributes).length === 0) return;

    const matchingVar = findVariationByAttributes(product, selectedAttributes);
    if (matchingVar && matchingVar.id !== selectedVariation?.id) {
      onVariationChange?.(matchingVar);
    }
  }, [selectedAttributes]);

  const handleAttributeChange = (attributeType, value) => {
    setSelectedAttributes(prev => ({
      ...prev,
      [attributeType]: value
    }));
  };

  // Renderizar seletor de cores
  const renderColorSelector = (attrType) => {
    const options = attrType.options || [];
    const currentValue = selectedAttributes[attrType.name];

    return (
      <div className={`space-y-2 ${compact ? 'space-y-1.5' : 'space-y-3'}`}>
        <div className="flex items-center justify-between">
          <label className={`block font-medium text-gray-900 dark:text-white ${compact ? 'text-xs' : 'text-sm'}`}>
            {attrType.label}{attrType.required && <span className="text-red-500 ml-1">*</span>}
          </label>
          {currentValue && (
            <span className={`text-gray-600 dark:text-gray-400 ${compact ? 'text-xs' : 'text-sm'}`}>
              {options.find(opt => opt.value === currentValue)?.label || currentValue}
            </span>
          )}
        </div>

        <div className={`flex flex-wrap gap-2 ${compact ? 'gap-1.5' : 'gap-2'}`}>
          {options.map((option) => {
            const isSelected = currentValue === option.value;
            const exists = variationExistsForAttributes(product, attrType.name, option.value, selectedAttributes);
            const hasStock = hasStockForAttributes(product, attrType.name, option.value, selectedAttributes);
            
            if (!exists) return null;

            return (
              <motion.button
                key={option.value}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleAttributeChange(attrType.name, option.value)}
                disabled={!exists}
                className={`
                  relative group
                  ${compact ? 'w-8 h-8' : 'w-10 h-10'}
                  rounded-full border-2 transition-all duration-200
                  ${isSelected 
                    ? 'border-primary-500 ring-2 ring-primary-200 dark:ring-primary-800 shadow-md' 
                    : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
                  }
                  ${!hasStock ? 'opacity-60' : ''}
                  ${!exists ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'}
                `}
                style={{ backgroundColor: option.color || '#6B7280' }}
                title={`${option.label}${!hasStock ? ' - Sem estoque' : hasStock ? ' - Disponível' : ''}`}
              >
                {isSelected && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <div className="bg-white dark:bg-gray-900 rounded-full p-0.5">
                      <CheckIcon className={`${compact ? 'w-3 h-3' : 'w-4 h-4'} text-primary-500`} />
                    </div>
                  </motion.div>
                )}

                {!hasStock && exists && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <XMarkIcon className={`${compact ? 'w-4 h-4' : 'w-5 h-5'} text-white drop-shadow-lg`} strokeWidth={3} />
                  </div>
                )}

                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                  <div className="bg-gray-900 dark:bg-gray-700 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                    {option.label}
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

  // Renderizar seletor de botões
  const renderButtonSelector = (attrType) => {
    const options = attrType.options || [];
    const currentValue = selectedAttributes[attrType.name];

    return (
      <div className={`space-y-2 ${compact ? 'space-y-1.5' : 'space-y-3'}`}>
        <div className="flex items-center justify-between">
          <label className={`block font-medium text-gray-900 dark:text-white ${compact ? 'text-xs' : 'text-sm'}`}>
            {attrType.label}{attrType.required && <span className="text-red-500 ml-1">*</span>}
          </label>
          {currentValue && (
            <span className={`text-gray-600 dark:text-gray-400 ${compact ? 'text-xs' : 'text-sm'}`}>
              {options.find(opt => opt.value === currentValue)?.label || currentValue}
            </span>
          )}
        </div>

        <div className={`flex flex-wrap gap-2 ${compact ? 'gap-1.5' : 'gap-2'}`}>
          {options.map((option) => {
            const isSelected = currentValue === option.value;
            const exists = variationExistsForAttributes(product, attrType.name, option.value, selectedAttributes);
            const hasStock = hasStockForAttributes(product, attrType.name, option.value, selectedAttributes);
            
            if (!exists) return null;

            return (
              <motion.button
                key={option.value}
                whileHover={{ scale: exists ? 1.02 : 1 }}
                whileTap={{ scale: exists ? 0.98 : 1 }}
                onClick={() => exists && handleAttributeChange(attrType.name, option.value)}
                disabled={!exists}
                className={`
                  relative
                  ${compact ? 'px-3 py-1.5 text-xs min-w-[50px]' : 'px-4 py-2.5 text-sm min-w-[60px]'}
                  rounded-lg border-2 font-medium transition-all duration-200
                  ${isSelected 
                    ? 'bg-primary-600 border-primary-600 text-white shadow-md ring-2 ring-primary-200 dark:ring-primary-800' 
                    : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white hover:border-primary-400'
                  }
                  ${!hasStock && exists ? 'opacity-60' : ''}
                  ${!exists ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'}
                `}
              >
                <span>{option.label}</span>
                {!hasStock && exists && (
                  <span className="block text-xs opacity-75 mt-0.5">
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
    if (!selectedVariation || (!showStock && !showPrice)) return null;

    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className={`${compact ? 'mt-2 pt-2' : 'mt-4 pt-4'} border-t border-gray-200 dark:border-gray-700`}
        >
          <div className="flex items-center justify-between flex-wrap gap-2">
            {showPrice && selectedVariation.preco > 0 && (
              <div className="flex items-baseline gap-2">
                <span className={`font-bold text-gray-900 dark:text-white ${compact ? 'text-base' : 'text-xl'}`}>
                  {new Intl.NumberFormat('pt-BR', {
                    style: 'currency',
                    currency: 'BRL'
                  }).format(selectedVariation.preco)}
                </span>
                {selectedVariation.precoOriginal && selectedVariation.precoOriginal > selectedVariation.preco && (
                  <span className={`text-gray-500 dark:text-gray-400 line-through ${compact ? 'text-xs' : 'text-sm'}`}>
                    {new Intl.NumberFormat('pt-BR', {
                      style: 'currency',
                      currency: 'BRL'
                    }).format(selectedVariation.precoOriginal)}
                  </span>
                )}
              </div>
            )}

            {showStock && (
              <div className={`flex items-center gap-2 ${compact ? 'text-xs' : 'text-sm'}`}>
                <span className="text-gray-600 dark:text-gray-400">Estoque:</span>
                <span className={`
                  font-semibold px-2 py-1 rounded-full
                  ${selectedVariation.stock > 10 
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                    : selectedVariation.stock > 0 
                      ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                      : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                  }
                `}>
                  {selectedVariation.stock > 10 ? 
                    'Disponível' : 
                    selectedVariation.stock > 0 ? 
                      `${selectedVariation.stock} unidade${selectedVariation.stock > 1 ? 's' : ''}` : 
                      'Esgotado'
                  }
                </span>
              </div>
            )}
          </div>

          {selectedVariation.sku && !compact && (
            <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
              SKU: {selectedVariation.sku}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    );
  };

  if (!product?.variations?.length || !product?.variationTypes?.length) {
    return null;
  }

  return (
    <div className={`space-y-4 ${compact ? 'space-y-3' : 'space-y-4'} ${className}`}>
      {product.variationTypes.map((attrType) => (
        <div key={attrType.name}>
          {attrType.displayType === 'color' ? (
            renderColorSelector(attrType)
          ) : (
            renderButtonSelector(attrType)
          )}
        </div>
      ))}

      {renderVariationInfo()}
    </div>
  );
};

export default VariationSelector;
