import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ScaleIcon, BeakerIcon, MinusIcon, PlusIcon, ShoppingCartIcon } from '@heroicons/react/24/outline';

// Simple unit conversion utilities
const convertUnit = (value, fromUnit, toUnit, type) => {
  if (fromUnit === toUnit) return value;
  
  const conversions = {
    weight: { kg: 1000, g: 1 },
    volume: { l: 1000, ml: 1 }
  };
  
  const conversionTable = type === 'weight' ? conversions.weight : conversions.volume;
  return (value * conversionTable[fromUnit]) / conversionTable[toUnit];
};

const formatUnit = (value, unit, type) => {
  return `${value.toFixed(2)} ${unit}`;
};

const getBestDisplayUnit = (value, currentUnit, type) => {
  if (type === 'weight') {
    if (currentUnit === 'g' && value >= 1000) return { value: value / 1000, unit: 'kg' };
    if (currentUnit === 'kg' && value < 1) return { value: value * 1000, unit: 'g' };
  } else if (type === 'volume') {
    if (currentUnit === 'ml' && value >= 1000) return { value: value / 1000, unit: 'l' };
    if (currentUnit === 'l' && value < 1) return { value: value * 1000, unit: 'ml' };
  }
  return { value, unit: currentUnit };
};

/**
 * MeasurableProductSelector
 * 
 * Componente profissional para seleção de produtos mensuráveis (peso/volume)
 * Inspirado em mercados online como Mercado Livre e iFood
 * 
 * Features:
 * - Conversão automática de unidades (kg ↔ g, L ↔ ml)
 * - Incrementos configuráveis
 * - Cálculo de preço em tempo real
 * - UX fluida com validações
 * - Suporte a peso e volume
 */
const MeasurableProductSelector = ({ product, onQuantityChange, initialQuantity = null }) => {
  const isVolume = product.isVolumeBased;
  const unitType = product.unitType || (isVolume ? 'volume' : 'weight');
  
  // Estado: quantidade e unidade selecionada
  const [quantity, setQuantity] = useState(initialQuantity || product.minIncrement || 1);
  const [selectedUnit, setSelectedUnit] = useState(product.unit);
  
  // Ícone baseado no tipo
  const Icon = isVolume ? BeakerIcon : ScaleIcon;
  
  // Opções de unidade disponíveis
  const unitOptions = product.availableUnits || [];
  
  // Cálculo do preço total
  const totalPrice = product.calculatePrice 
    ? product.calculatePrice(quantity, selectedUnit)
    : product.pricePerUnit * quantity;
  
  // Atualizar quantidade quando mudar externamente
  useEffect(() => {
    if (initialQuantity !== null) {
      setQuantity(initialQuantity);
    }
  }, [initialQuantity]);
  
  // Notificar mudanças
  useEffect(() => {
    if (onQuantityChange) {
      onQuantityChange({
        quantity,
        unit: selectedUnit,
        totalPrice,
        // Quantidade na unidade base do produto para cálculos
        baseQuantity: convertUnit(quantity, selectedUnit, product.unit, unitType)
      });
    }
  }, [quantity, selectedUnit]);
  
  /**
   * Incrementar quantidade
   */
  const handleIncrement = () => {
    const newQty = quantity + product.increment;
    
    // Validar estoque
    const baseQty = convertUnit(newQty, selectedUnit, product.unit, unitType);
    if (product.stock && baseQty > product.stock) {
      // TODO: Mostrar toast de erro "Estoque insuficiente"
      return;
    }
    
    setQuantity(newQty);
  };
  
  /**
   * Decrementar quantidade
   */
  const handleDecrement = () => {
    const newQty = quantity - product.increment;
    
    // Validar mínimo
    if (newQty < product.minIncrement) {
      return;
    }
    
    setQuantity(newQty);
  };
  
  /**
   * Mudança manual de quantidade
   */
  const handleQuantityChange = (e) => {
    const value = parseFloat(e.target.value);
    
    if (isNaN(value) || value < 0) {
      return;
    }
    
    // Validar mínimo
    if (value < product.minIncrement) {
      setQuantity(product.minIncrement);
      return;
    }
    
    // Validar estoque
    const baseQty = convertUnit(value, selectedUnit, product.unit, unitType);
    if (product.stock && baseQty > product.stock) {
      // Ajustar para máximo disponível
      const maxInSelectedUnit = convertUnit(product.stock, product.unit, selectedUnit, unitType);
      setQuantity(maxInSelectedUnit);
      return;
    }
    
    setQuantity(value);
  };
  
  /**
   * Trocar unidade
   */
  const handleUnitChange = (newUnit) => {
    // Converter quantidade atual para nova unidade
    const convertedQty = convertUnit(quantity, selectedUnit, newUnit, unitType);
    setQuantity(convertedQty);
    setSelectedUnit(newUnit);
  };
  
  /**
   * Formatar display de quantidade com unidade
   */
  const formatQuantityDisplay = () => {
    const { value, unit: bestUnit } = getBestDisplayUnit(quantity, selectedUnit, unitType);
    return formatUnit(value, bestUnit, unitType);
  };
  
  /**
   * Verificar se estoque está baixo
   */
  const isLowStock = () => {
    if (!product.stock) return false;
    const baseQty = convertUnit(quantity, selectedUnit, product.unit, unitType);
    return product.stock - baseQty < convertUnit(5, product.unit, product.unit, unitType);
  };
  
  /**
   * Verificar se sem estoque
   */
  const isOutOfStock = () => {
    return product.stock !== undefined && product.stock <= 0;
  };
  
  return (
    <div className="space-y-4">
      {/* Header com ícone e tipo */}
      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
        <Icon className="w-5 h-5" />
        <span className="font-medium">
          {isVolume ? 'Vendido por Volume' : 'Vendido por Peso'}
        </span>
        <span className="text-xs px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full">
          R$ {product.pricePerUnit.toFixed(2)}/{product.unitLabel}
        </span>
      </div>
      
      {/* Seletor de unidade (se houver múltiplas opções) */}
      {unitOptions.length > 1 && (
        <div className="flex gap-2">
          {unitOptions.map((unit) => {
            const isSelected = unit === selectedUnit;
            return (
              <motion.button
                key={unit}
                onClick={() => handleUnitChange(unit)}
                className={`
                  px-4 py-2 rounded-lg border-2 transition-all text-sm font-medium
                  ${isSelected
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                    : 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-gray-400 dark:hover:border-gray-500'
                  }
                  disabled:opacity-50 disabled:cursor-not-allowed
                `}
                whileTap={{ scale: 0.95 }}
                disabled={isOutOfStock()}
              >
                {formatUnit(1, unit, unitType).split(' ')[1]}
              </motion.button>
            );
          })}
        </div>
      )}
      
      {/* Controles de quantidade */}
      <div className="space-y-3">
        {/* Botões de incremento */}
        <div className="flex items-center gap-3">
          <motion.button
            onClick={handleDecrement}
            disabled={quantity <= product.minIncrement || isOutOfStock()}
            className="p-2 rounded-lg border-2 border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            whileTap={{ scale: 0.9 }}
          >
            <MinusIcon className="w-5 h-5" />
          </motion.button>
          
          {/* Input de quantidade */}
          <div className="flex-1 relative">
            <input
              type="number"
              value={quantity}
              onChange={handleQuantityChange}
              step={product.increment}
              min={product.minIncrement}
              disabled={isOutOfStock()}
              className="
                w-full px-4 py-3 text-center text-lg font-semibold rounded-lg
                border-2 border-gray-300 dark:border-gray-600
                focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20
                disabled:opacity-50 disabled:cursor-not-allowed
                dark:bg-gray-800 dark:text-white
                transition-all
              "
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-500 dark:text-gray-400 pointer-events-none">
              {formatUnit(1, selectedUnit, unitType).split(' ')[1]}
            </div>
          </div>
          
          <motion.button
            onClick={handleIncrement}
            disabled={isOutOfStock()}
            className="p-2 rounded-lg border-2 border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            whileTap={{ scale: 0.9 }}
          >
            <PlusIcon className="w-5 h-5" />
          </motion.button>
        </div>
        
        {/* Display amigável da quantidade */}
        <div className="text-center">
          <span className="text-sm text-gray-600 dark:text-gray-400">
            Quantidade: <span className="font-semibold text-gray-900 dark:text-white">{formatQuantityDisplay()}</span>
          </span>
        </div>
        
        {/* Incremento rápido */}
        <div className="flex gap-2 justify-center">
          {[
            { label: `+${product.increment}${product.unitLabel}`, value: product.increment },
            { label: `+${product.increment * 5}${product.unitLabel}`, value: product.increment * 5 },
            { label: `+${product.increment * 10}${product.unitLabel}`, value: product.increment * 10 }
          ].map((quick) => (
            <button
              key={quick.label}
              onClick={() => {
                const newQty = quantity + quick.value;
                const baseQty = convertUnit(newQty, selectedUnit, product.unit, unitType);
                if (!product.stock || baseQty <= product.stock) {
                  setQuantity(newQty);
                }
              }}
              disabled={isOutOfStock()}
              className="
                px-3 py-1 text-xs rounded-md
                bg-gray-100 dark:bg-gray-700
                text-gray-700 dark:text-gray-300
                hover:bg-gray-200 dark:hover:bg-gray-600
                disabled:opacity-30 disabled:cursor-not-allowed
                transition-all
              "
            >
              {quick.label}
            </button>
          ))}
        </div>
      </div>
      
      {/* Preço total */}
      <div className="p-4 rounded-lg bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800">
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Preço Total:
          </span>
          <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            R$ {totalPrice.toFixed(2)}
          </span>
        </div>
        
        {/* Informação de preço por unidade */}
        <div className="mt-1 text-xs text-gray-600 dark:text-gray-400">
          R$ {product.pricePerUnit.toFixed(2)} por {product.unitLabel}
        </div>
      </div>
      
      {/* Avisos de estoque */}
      {isLowStock() && !isOutOfStock() && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800"
        >
          <p className="text-sm text-yellow-800 dark:text-yellow-300 font-medium">
            ⚠️ Estoque baixo! Apenas {formatUnit(product.stock, product.unit, unitType)} disponível(eis)
          </p>
        </motion.div>
      )}
      
      {isOutOfStock() && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800"
        >
          <p className="text-sm text-red-800 dark:text-red-300 font-medium">
            ❌ Produto indisponível no momento
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default MeasurableProductSelector;
