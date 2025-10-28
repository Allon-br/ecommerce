import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PhotoIcon } from '@heroicons/react/24/outline';
import { fetchAllonProductImage, generatePlaceholder } from '@/services/productImageService';

/**
 * ProductImage - Componente inteligente para exibição de imagens de produtos
 * 
 * Características:
 * - Busca imagens da API Allon
 * - Fallback automático para placeholder personalizado
 * - Loading state com skeleton
 * - Lazy loading nativo
 * - Tratamento de erros
 * - Zoom on hover (opcional)
 * - Responsivo
 */

const ProductImage = ({
  product,
  alt,
  className = '',
  imageClassName = '',
  size = 'medium',
  showAttribution = false,
  enableZoom = false,
  priority = false,
  onLoad,
  onError
}) => {
  const [imageData, setImageData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);

  // Tamanhos predefinidos
  const sizeClasses = {
    small: 'w-16 h-16',
    medium: 'w-32 h-32',
    large: 'w-64 h-64',
    full: 'w-full h-auto',
    card: 'w-full aspect-square',
    thumbnail: 'w-20 h-20',
    hero: 'w-full h-96'
  };

  useEffect(() => {
    loadImage();
  }, [product?.id, product?.idproduto, product?.name, product?.nome]);

  const loadImage = async () => {
    if (!product) {
      setImageData(generatePlaceholder('Produto'));
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setHasError(false);

    try {
      const data = await fetchAllonProductImage(product);
      setImageData(data);
      onLoad?.(data);
    } catch (error) {
      console.error('Error loading product image:', error);
      setHasError(true);
      setImageData(generatePlaceholder(product.name || product.nome));
      onError?.(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageError = () => {
    if (!hasError) {
      setHasError(true);
      setImageData(generatePlaceholder(product?.name || product?.nome || 'Produto'));
    }
  };

  const handleImageLoad = () => {
    setIsLoading(false);
  };

  const containerClasses = `
    relative overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-800
    ${sizeClasses[size] || size}
    ${className}
  `;

  const imgClasses = `
    w-full h-full object-cover transition-transform duration-300
    ${enableZoom && !isLoading ? 'hover:scale-110 cursor-zoom-in' : ''}
    ${isZoomed ? 'scale-150' : ''}
    ${imageClassName}
  `;

  return (
    <div className={containerClasses}>
      <AnimatePresence mode="wait">
        {isLoading ? (
          // Skeleton loading
          <motion.div
            key="skeleton"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <div className="animate-pulse bg-gray-200 dark:bg-gray-700 w-full h-full flex items-center justify-center">
              <PhotoIcon className="w-1/3 h-1/3 text-gray-400 dark:text-gray-600" />
            </div>
          </motion.div>
        ) : (
          // Image loaded
          <motion.div
            key="image"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full h-full"
          >
            <img
              src={imageData?.url || imageData?.thumbnail}
              alt={alt || imageData?.alt || product?.name || product?.nome || 'Produto'}
              className={imgClasses}
              loading={priority ? 'eager' : 'lazy'}
              onLoad={handleImageLoad}
              onError={handleImageError}
              onClick={() => enableZoom && setIsZoomed(!isZoomed)}
            />

            {/* Placeholder indicator */}
            {imageData?.isPlaceholder && (
              <div className="absolute top-2 right-2">
                <div className="bg-yellow-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                  Sem foto
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Zoom overlay */}
      {enableZoom && isZoomed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setIsZoomed(false)}
        >
          <img
            src={imageData?.url}
            alt={alt || imageData?.alt}
            className="max-w-full max-h-full object-contain"
          />
          <button
            className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors"
            onClick={() => setIsZoomed(false)}
          >
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </motion.div>
      )}
    </div>
  );
};

export default ProductImage;
