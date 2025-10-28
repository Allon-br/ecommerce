import { Fragment, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  XMarkIcon, 
  ShoppingCartIcon, 
  EyeIcon, 
  StarIcon,
  HeartIcon,
  TruckIcon,
  ShieldCheckIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon, StarIcon as StarSolidIcon } from '@heroicons/react/24/solid';

const ProductQuickView = ({ product, isOpen, onClose, onAddToCart, onViewDetails }) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    if (isOpen) {
      console.log('Quick View opened for:', product);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen, product]);

  if (!product) return null;

  const formatPrice = (price) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(price || 0);
  };

  const getBadgeColor = (badge) => {
    switch (badge) {
      case 'Oferta': return 'bg-red-500';
      case 'Novo': return 'bg-green-500';
      case 'Bestseller': return 'bg-blue-500';
      case 'Premium': return 'bg-purple-500';
      case 'Profissional': return 'bg-indigo-500';
      case 'Gamer': return 'bg-pink-500';
      default: return 'bg-gray-500';
    }
  };

  // Mock de imagens adicionais para demonstração
  const productImages = product.image ? [
    product.image,
    product.image.replace('w=600', 'w=600&h=600&fit=crop&crop=center'),
    product.image.replace('w=600', 'w=600&h=600&fit=crop&crop=top'),
  ] : [];

  // Mock de especificações
  const specifications = [
    { label: 'Marca', value: product.brand || 'N/A' },
    { label: 'Categoria', value: product.category || 'Eletrônicos' },
    { label: 'Modelo', value: product.model || '2024' },
    { label: 'Garantia', value: '12 meses' },
    { label: 'Peso', value: '1.2 kg' },
    { label: 'Dimensões', value: '25 x 15 x 5 cm' },
  ];

  // Mock de descrição mais rica
  const richDescription = product.description || 
    `Descubra a excelência em ${product.category || 'tecnologia'} com este produto ${product.brand || 'premium'}. 
    Desenvolvido com os mais altos padrões de qualidade, oferece performance excepcional e design elegante. 
    Perfeito para uso ${product.category === 'Gamer' ? 'gaming' : 'profissional'}, este produto combina 
    inovação e confiabilidade em um único dispositivo.`;

  const features = [
    'Alta qualidade e durabilidade',
    'Design moderno e elegante',
    'Fácil de usar e instalar',
    'Suporte técnico especializado',
    'Garantia estendida disponível'
  ];

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <Fragment>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-[9998]"
            onClick={onClose}
          />

          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: 'tween', duration: 0.25 }}
            className="fixed inset-x-4 md:inset-x-auto md:left-1/2 md:-translate-x-1/2 top-4 md:top-8 z-[9999] bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-auto md:w-[900px] max-h-[90vh] overflow-y-auto"
            role="dialog"
            aria-modal="true"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                Pré‑visualização do Produto
              </h3>
              <div className="flex items-center space-x-2">
                <button 
                  onClick={() => setIsFavorite(!isFavorite)}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  {isFavorite ? (
                    <HeartSolidIcon className="w-6 h-6 text-red-500" />
                  ) : (
                    <HeartIcon className="w-6 h-6 text-gray-400" />
                  )}
                </button>
                <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  <XMarkIcon className="w-6 h-6 text-gray-500" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Images Section */}
                <div className="space-y-4">
                  {/* Main Image */}
                  <div className="relative aspect-square bg-gray-100 dark:bg-gray-800 rounded-xl overflow-hidden group">
                    {productImages[selectedImage] && (
                      <img 
                        src={productImages[selectedImage]} 
                        alt={product.name} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                      />
                    )}
                    
                    {/* Badges */}
                    <div className="absolute top-4 left-4 flex flex-col space-y-2">
                      {product.badge && (
                        <div className={`${getBadgeColor(product.badge)} text-white text-xs font-semibold px-3 py-1 rounded-full`}>
                          {product.badge}
                        </div>
                      )}
                      {product.discount && (
                        <div className="bg-red-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
                          -{product.discount}%
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Thumbnail Images */}
                  {productImages.length > 1 && (
                    <div className="flex space-x-2">
                      {productImages.map((image, index) => (
                        <button
                          key={index}
                          onClick={() => setSelectedImage(index)}
                          className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                            selectedImage === index 
                              ? 'border-primary-500' 
                              : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                          }`}
                        >
                          <img src={image} alt={`${product.name} ${index + 1}`} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Product Info */}
                <div className="space-y-6">
                  {/* Title and Rating */}
                  <div>
                    <h4 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                      {product.name}
                    </h4>
                    
                    {/* Rating */}
                    <div className="flex items-center space-x-2 mb-3">
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <StarSolidIcon
                            key={i}
                            className={`w-5 h-5 ${
                              i < Math.floor(product.rating || 4.5)
                                ? 'text-yellow-400'
                                : 'text-gray-300 dark:text-gray-600'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {product.rating || 4.5} ({product.reviews || 0} avaliações)
                      </span>
                    </div>

                    {/* Brand and Category */}
                    <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                      {product.brand && <span>Marca: <strong>{product.brand}</strong></span>}
                      {product.category && <span>Categoria: <strong>{product.category}</strong></span>}
                    </div>
                  </div>

                  {/* Price */}
                  <div className="flex items-center space-x-3">
                    <span className="text-3xl font-bold text-gray-900 dark:text-white">
                      {formatPrice(product.price)}
                    </span>
                    {product.originalPrice && (
                      <span className="text-lg text-gray-500 dark:text-gray-400 line-through">
                        {formatPrice(product.originalPrice)}
                      </span>
                    )}
                    {product.discount && (
                      <span className="bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400 text-sm font-semibold px-2 py-1 rounded">
                        Economize {formatPrice(product.originalPrice - product.price)}
                      </span>
                    )}
                  </div>

                  {/* Description */}
                  <div>
                    <h5 className="font-semibold text-gray-900 dark:text-white mb-2">Descrição</h5>
                    <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">
                      {richDescription}
                    </p>
                  </div>

                  {/* Features */}
                  <div>
                    <h5 className="font-semibold text-gray-900 dark:text-white mb-3">Principais Características</h5>
                    <ul className="space-y-2">
                      {features.map((feature, index) => (
                        <li key={index} className="flex items-center text-sm text-gray-700 dark:text-gray-300">
                          <div className="w-2 h-2 bg-primary-500 rounded-full mr-3 flex-shrink-0"></div>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Specifications */}
                  <div>
                    <h5 className="font-semibold text-gray-900 dark:text-white mb-3">Especificações</h5>
                    <div className="grid grid-cols-2 gap-3">
                      {specifications.map((spec, index) => (
                        <div key={index} className="flex justify-between py-2 border-b border-gray-100 dark:border-gray-800">
                          <span className="text-sm text-gray-600 dark:text-gray-400">{spec.label}:</span>
                          <span className="text-sm font-medium text-gray-900 dark:text-white">{spec.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Shipping Info */}
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 space-y-3">
                    <div className="flex items-center text-sm text-gray-700 dark:text-gray-300">
                      <TruckIcon className="w-5 h-5 mr-2 text-green-500" />
                      <span>Frete grátis para todo o Brasil</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-700 dark:text-gray-300">
                      <ShieldCheckIcon className="w-5 h-5 mr-2 text-blue-500" />
                      <span>Garantia de 12 meses</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-700 dark:text-gray-300">
                      <ArrowPathIcon className="w-5 h-5 mr-2 text-purple-500" />
                      <span>Troca em até 7 dias</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                    <button
                      onClick={onAddToCart}
                      className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-primary-600 hover:bg-primary-700 text-white font-semibold transition-colors"
                    >
                      <ShoppingCartIcon className="w-5 h-5 mr-2" />
                      Adicionar ao carrinho
                    </button>
                    <button
                      onClick={onViewDetails}
                      className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-900 dark:text-white font-semibold transition-colors"
                    >
                      <EyeIcon className="w-5 h-5 mr-2" />
                      Ver detalhes completos
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </Fragment>
      )}
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
};

export default ProductQuickView;


