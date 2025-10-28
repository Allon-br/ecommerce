import React from 'react';

/**
 * Componente para exibir informações de variação do produto
 */
const VariationInfo = ({ product, size = 'sm', showColor = true, showSize = true, showOther = false }) => {
  if (!product?.isVariation || !product?.variationInfo) {
    return null;
  }

  const { variationInfo } = product;
  const sizeClasses = {
    xs: 'text-xs',
    sm: 'text-sm', 
    md: 'text-base',
    lg: 'text-lg'
  };

  return (
    <div className={`flex items-center gap-2 ${sizeClasses[size]}`}>
      {/* Cor */}
      {showColor && variationInfo.cor && (
        <div className="flex items-center gap-1">
          {variationInfo.corHex && (
            <div 
              className="w-4 h-4 rounded-full border border-gray-300 flex-shrink-0"
              style={{ backgroundColor: variationInfo.corHex }}
              title={`Cor: ${variationInfo.cor}`}
            />
          )}
          <span className="text-gray-600 dark:text-gray-400 capitalize">
            {variationInfo.cor}
          </span>
        </div>
      )}

      {/* Tamanho */}
      {showSize && variationInfo.tamanho && (
        <div className="flex items-center gap-1">
          <span className="text-gray-500 dark:text-gray-500">•</span>
          <span className="text-gray-600 dark:text-gray-400">
            {variationInfo.tamanho}
          </span>
        </div>
      )}

      {/* Outras características */}
      {showOther && variationInfo.outras && variationInfo.outras.length > 0 && (
        <div className="flex items-center gap-1">
          <span className="text-gray-500 dark:text-gray-500">•</span>
          <span className="text-gray-600 dark:text-gray-400">
            {variationInfo.outras.map(o => o.valor).join(', ')}
          </span>
        </div>
      )}
    </div>
  );
};

/**
 * Componente para exibir badge de variação
 */
export const VariationBadge = ({ product, className = '' }) => {
  if (!product?.isVariation) {
    return null;
  }

  const { variationInfo } = product;
  let badgeText = '';
  let badgeColor = 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';

  // Priorizar cor se disponível
  if (variationInfo?.cor) {
    badgeText = variationInfo.cor;
    badgeColor = 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
  } else if (variationInfo?.tamanho) {
    badgeText = variationInfo.tamanho;
    badgeColor = 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
  }

  if (!badgeText) return null;

  return (
    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${badgeColor} ${className}`}>
      {badgeText}
    </span>
  );
};

/**
 * Componente para exibir seletor de cor compacto
 */
export const ColorDot = ({ color, isSelected = false, onClick, size = 'md' }) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  };

  return (
    <button
      onClick={onClick}
      className={`
        ${sizeClasses[size]} 
        rounded-full border-2 transition-all
        ${isSelected 
          ? 'border-primary-500 shadow-lg scale-110' 
          : 'border-gray-300 hover:border-gray-400'
        }
      `}
      style={{ backgroundColor: color }}
      title={`Cor disponível`}
    />
  );
};

/**
 * Componente para exibir indicador de múltiplas variações
 */
export const MultipleVariationsIndicator = ({ count, className = '' }) => {
  if (!count || count <= 1) return null;

  return (
    <div className={`inline-flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 ${className}`}>
      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
        <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z"/>
      </svg>
      <span>+{count - 1} variações</span>
    </div>
  );
};

export default VariationInfo;