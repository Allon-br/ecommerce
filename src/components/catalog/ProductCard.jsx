import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import ProductQuickView from './ProductQuickView';
import ProductImage from '@components/ui/ProductImage';
import VariationInfo, { VariationBadge } from '@components/ui/VariationInfo';
import VariationSelector from './VariationSelector';
import useCartStore from '@stores/cartStore';
import { 
  HeartIcon, 
  ShoppingCartIcon, 
  EyeIcon,
  StarIcon,
  PlusIcon,
  MinusIcon,
  CheckIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';

const ProductCard = ({ product, layout = 'grid', isHome = false }) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [showQuantitySelector, setShowQuantitySelector] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [tempQuantity, setTempQuantity] = useState(1);
  
  // Estados para variações
  const [selectedVariation, setSelectedVariation] = useState(null);
  const [showVariations, setShowVariations] = useState(false);
  
  const navigate = useNavigate();
  const addItem = useCartStore((s) => s.addItem);
  const updateItem = useCartStore((s) => s.updateItem);
  const removeItem = useCartStore((s) => s.removeItem);
  const items = useCartStore((s) => s.items);

  // Verificar se o produto tem variações
  const hasVariations = product.hasVariations && product.variations && product.variations.length > 0;
  
  // Produto atual (variação selecionada ou produto principal)
  const currentProduct = selectedVariation || (hasVariations ? product.variations[0] : product);
  const handleOpenQuickView = (evt) => {
    if (evt) {
      evt.preventDefault();
      evt.stopPropagation();
    }
    console.log('handleOpenQuickView called, product:', product);
    setIsQuickViewOpen(true);
    console.log('isQuickViewOpen set to true');
  };

  const handleQuickViewAddToCart = () => {
    const addEvent = new CustomEvent('cart:add', { detail: { product } });
    window.dispatchEvent(addEvent);
    setIsQuickViewOpen(false);
  };

  const handleViewDetails = () => {
    navigate(`/produto/${product.id}`);
  };

  // Verificar se o produto já está no carrinho
  const productId = hasVariations && selectedVariation ? selectedVariation.id : product.id;
  const cartItem = items.find(item => (item.id || item.productId || item.idvariacaoproduto) === productId);
  const currentQuantity = cartItem ? cartItem.quantity : 0;

  const handleAddToCart = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    
    // Se tem variações mas nenhuma está selecionada, mostrar seletor de variações
    if (hasVariations && !selectedVariation) {
      setShowVariations(true);
      return;
    }
    
    if (cartItem) {
      // Se já está no carrinho, mostrar seletor de quantidade
      setQuantity(cartItem.quantity);
      setTempQuantity(cartItem.quantity);
      setShowQuantitySelector(true);
    } else {
      // Se não está no carrinho, mostrar seletor de quantidade (não adicionar direto)
      setQuantity(1);
      setTempQuantity(1);
      setShowQuantitySelector(true);
    }
  };

  const handleTempQuantityChange = (newQuantity) => {
    if (newQuantity <= 0) {
      setTempQuantity(1);
    } else {
      setTempQuantity(newQuantity);
    }
  };

  const handleIncrement = () => {
    handleTempQuantityChange(tempQuantity + 1);
  };

  const handleDecrement = () => {
    handleTempQuantityChange(tempQuantity - 1);
  };

  const handleConfirmQuantity = () => {
    if (tempQuantity <= 0) {
      removeItem(productId);
      setShowQuantitySelector(false);
      setQuantity(1);
      setTempQuantity(1);
    } else {
      if (cartItem) {
        // Se já está no carrinho, atualizar quantidade
        updateItem(productId, tempQuantity);
      } else {
        // Se não está no carrinho, adicionar com a quantidade especificada
        const itemData = hasVariations && selectedVariation ? {
          id: selectedVariation.id,
          productId: product.id,
          idvariacaoproduto: selectedVariation.id,
          name: `${product.name} - ${Object.values(selectedVariation.attributes).join(', ')}`,
          price: selectedVariation.price,
          image: selectedVariation.image,
          quantity: tempQuantity,
          attributes: selectedVariation.attributes,
          sku: selectedVariation.sku
        } : {
          id: product.id,
          productId: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          quantity: tempQuantity,
        };
        
        addItem(itemData);
      }
      setQuantity(tempQuantity);
      setShowQuantitySelector(false);
    }
  };

  const handleCancelQuantity = () => {
    setShowQuantitySelector(false);
    setTempQuantity(quantity);
  };

  const handleVariationChange = (variation) => {
    setSelectedVariation(variation);
    // Se estava mostrando o seletor de variações, fechá-lo
    if (showVariations) {
      setShowVariations(false);
    }
  };

  const handleCloseVariations = () => {
    setShowVariations(false);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price);
  };

  const getBadgeColor = (badge) => {
    switch (badge) {
      case 'Oferta':
        return 'bg-red-500';
      case 'Novo':
        return 'bg-green-500';
      case 'Bestseller':
        return 'bg-blue-500';
      case 'Premium':
        return 'bg-purple-500';
      case 'Profissional':
        return 'bg-indigo-500';
      case 'Gamer':
        return 'bg-pink-500';
      default:
        return 'bg-gray-500';
    }
  };

  if (layout === 'list') {
    return (
      <motion.div
        whileHover={{ y: -2 }}
        className="bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group w-[180px] min-w-[160px]"
      >
        <div className="flex p-4 gap-4">
          {/* Product Image */}
            <div className="relative w-24 h-24 flex-shrink-0 overflow-hidden rounded-md">
            <ProductImage
              product={currentProduct}
              width={128}
              height={128}
              quality="medium"
              className="w-full h-full group-hover:scale-105 transition-transform duration-300"
            />
            
            {/* Badge */}
            {product.badge && (
              <div className={`absolute top-2 left-2 ${getBadgeColor(product.badge)} text-white text-xs font-semibold px-2 py-1 rounded-full`}>
                {product.badge}
              </div>
            )}
            
            {/* Badge de Variação */}
            {product.isVariation && (
              <div className="absolute bottom-2 left-2">
                <VariationBadge product={product} />
              </div>
            )}
            
            {/* Discount */}
            {(currentProduct.discount || product.discount) && (
              <div className="absolute top-2 right-2 bg-red-500 text-white text-xs font-semibold px-2 py-1 rounded-full">
                -{(currentProduct.discount || product.discount)}%
              </div>
            )}
          </div>
          
          {/* Product Info */}
          <div className="flex-1 flex flex-col justify-between">
            <div>
              <Link
                to={`/produto/${product.id}`}
                className="block hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
              >
                  <h3 className="font-semibold text-gray-900 dark:text-white text-lg mb-1 line-clamp-2">
                  {product.name || product.nome}
                </h3>
              </Link>
              
              {/* Informações de Variação */}
              <VariationInfo product={product} size="sm" className="mb-2" />
              
                {/* Preço e unidade para produtos variáveis */}
                {currentProduct.variavel && currentProduct.unidmedida ? (
                  <div className="mb-2">
                      <span className="text-base font-semibold text-gray-900 dark:text-white">
                      {formatPrice(currentProduct.vlrvendaecommerce)}
                    </span>
                    <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">
                        / {currentProduct.unidmedida}
                    </span>
                  </div>
                ) : (
                  <div className="mb-2">
                    <span className="text-base font-semibold text-gray-900 dark:text-white">
                      {formatPrice(currentProduct.vlrvendaecommerce)}
                    </span>
                  </div>
                )}
              {/* Rating */}
              <div className="flex items-center mb-2">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <StarIcon
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(product.rating)
                          ? 'text-yellow-400 fill-current'
                          : 'text-gray-300 dark:text-gray-600'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">
                  ({product.reviews})
                </span>
              </div>
              
              {/* Brand and Category */}
              <div className="flex items-center gap-2 mb-2">
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {product.brand}
                </span>
                <span className="text-gray-300 dark:text-gray-600">•</span>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {product.category}
                </span>
              </div>
              
              {/* Variations Selector - List Layout */}
              {hasVariations && (
                <div className="mb-3">
                  {showVariations ? (
                    <div className="space-y-2 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                          Escolha as opções
                        </h4>
                        <button
                          onClick={handleCloseVariations}
                          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                        >
                          <XMarkIcon className="w-4 h-4" />
                        </button>
                      </div>
                      <VariationSelector
                        product={product}
                        selectedVariation={selectedVariation}
                        onVariationChange={handleVariationChange}
                        compact={true}
                      />
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowVariations(true)}
                      className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
                    >
                      {selectedVariation ? 
                        `${Object.values(selectedVariation.attributes).join(' • ')} - Alterar` : 
                        'Escolher opções'
                      }
                    </button>
                  )}
                </div>
              )}
            </div>
            
            {/* Price and Actions */}
               <div className="flex items-center justify-between">
                 <div className="flex items-center space-x-2">
                   <span className="text-xl font-bold text-gray-900 dark:text-white">
                     {formatPrice(currentProduct.price)}
                   </span>
                   {(currentProduct.originalPrice || product.originalPrice) && (
                     <span className="text-sm text-gray-500 dark:text-gray-400 line-through">
                       {formatPrice(currentProduct.originalPrice || product.originalPrice)}
                     </span>
                   )}
                 </div>
                 {/* Novo botão e seletor de quantidade */}
                 <div className="flex items-center space-x-2">
                   <button
                     onClick={() => setIsFavorite(!isFavorite)}
                     className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                   >
                     {isFavorite ? (
                       <HeartSolidIcon className="w-5 h-5 text-red-500" />
                     ) : (
                       <HeartIcon className="w-5 h-5" />
                     )}
                   </button>
                   <button
                     onClick={handleOpenQuickView}
                     className="p-2 text-gray-400 hover:text-primary-600 transition-colors"
                     type="button"
                   >
                     <EyeIcon className="w-5 h-5" />
                   </button>
                   {/* Botão fixo de adicionar ao carrinho */}
                   <button 
                     onClick={handleAddToCart}
                     className="bg-primary-600 hover:bg-primary-700 text-white p-2 rounded-lg transition-colors min-w-[120px]"
                     style={{ position: 'relative', zIndex: 1 }}
                   >
                     Adicionar ao carrinho
                   </button>
                 </div>
                 {/* Seletor de quantidade aparece abaixo do botão, como popup/fixo */}
                 {showQuantitySelector && (
                   <div className="flex items-center space-x-1 bg-gray-100 dark:bg-gray-800 rounded-lg px-2 py-1 mt-2 justify-center">
                     <button
                       onClick={handleDecrement}
                       className="text-primary-600 hover:bg-primary-100 p-1 rounded transition-colors"
                       title="Diminuir"
                     >
                       <MinusIcon className="w-4 h-4" />
                     </button>
                     <span className="text-primary-600 font-semibold min-w-[20px] text-center text-sm">
                       {tempQuantity}
                     </span>
                     <button
                       onClick={handleIncrement}
                       className="text-primary-600 hover:bg-primary-100 p-1 rounded transition-colors"
                       title="Aumentar"
                     >
                       <PlusIcon className="w-4 h-4" />
                     </button>
                     <button
                       onClick={handleConfirmQuantity}
                       className="text-green-600 hover:bg-green-100 p-1 rounded transition-colors ml-1"
                       title="Confirmar"
                     >
                       <CheckIcon className="w-4 h-4" />
                     </button>
                     <button
                       onClick={() => { setTempQuantity(1); removeItem(productId); setShowQuantitySelector(false); }}
                       className="text-red-600 hover:bg-red-100 p-1 rounded transition-colors"
                       title="Remover do carrinho"
                     >
                       <XMarkIcon className="w-4 h-4" />
                     </button>
                   </div>
                 )}
               </div>
          </div>
        </div>
      </motion.div>
    );
  }

  // Grid layout (default)
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group h-full flex flex-col"
    >
      {/* Product Image */}
      <div className="relative aspect-square overflow-hidden">
        <ProductImage
          product={currentProduct}
          className="w-full h-full group-hover:scale-105 transition-transform duration-300"
          quality="medium"
        />
        
        {/* Badge */}
        {product.badge && (
          <div className={`absolute top-3 left-3 ${getBadgeColor(product.badge)} text-white text-xs font-semibold px-2 py-1 rounded-full`}>
            {product.badge}
          </div>
        )}
        
        {/* Badge de Variação */}
        {product.isVariation && (
          <div className="absolute bottom-3 left-3">
            <VariationBadge product={product} />
          </div>
        )}
        
        {/* Discount */}
        {(currentProduct.discount || product.discount) && (
          <div className="absolute top-3 right-3 bg-red-500 text-white text-xs font-semibold px-2 py-1 rounded-full">
            -{(currentProduct.discount || product.discount)}%
          </div>
        )}
        
        {/* Quick Actions - só na Home */}
        {isHome && (
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
            <div className="flex space-x-2">
              <button
                onClick={() => setIsFavorite(!isFavorite)}
                className="bg-white/90 hover:bg-white text-gray-800 p-2 rounded-full transition-colors"
              >
                {isFavorite ? (
                  <HeartSolidIcon className="w-5 h-5 text-red-500" />
                ) : (
                  <HeartIcon className="w-5 h-5" />
                )}
              </button>
              <button
                onClick={handleOpenQuickView}
                className="bg-white/90 hover:bg-white text-gray-800 p-2 rounded-full transition-colors"
              >
                <EyeIcon className="w-5 h-5" />
              </button>
              <button 
                onClick={handleAddToCart}
                className="bg-primary-600 hover:bg-primary-700 text-white p-2 rounded-full transition-colors"
              >
                <ShoppingCartIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>
      
      {/* Product Info */}
      <div className="p-4 flex flex-col flex-grow">
        <Link
          to={`/produto/${product.id}`}
          className="block hover:text-primary-600 dark:hover:text-primary-400 transition-colors mb-2"
        >
          <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-2 min-h-[3rem] flex items-center">
            {product.name || product.nome}
          </h3>
        </Link>
        
        {/* Informações de Variação */}
        <VariationInfo product={product} size="sm" className="mb-2" />
        
        {/* Rating */}
        <div className="flex items-center mb-2">
          <div className="flex items-center">
            {[...Array(5)].map((_, i) => (
              <StarIcon
                key={i}
                className={`w-4 h-4 ${
                  i < Math.floor(product.rating)
                    ? 'text-yellow-400 fill-current'
                    : 'text-gray-300 dark:text-gray-600'
                }`}
              />
            ))}
          </div>
          <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">
            ({product.reviews})
          </span>
        </div>
        
        {/* Price - Always at bottom */}
        <div className="flex items-center space-x-2 mt-auto">
          <span className="text-lg font-bold text-gray-900 dark:text-white">
            {formatPrice(currentProduct.price)}
          </span>
          {(currentProduct.originalPrice || product.originalPrice) && (
            <span className="text-sm text-gray-500 dark:text-gray-400 line-through">
              {formatPrice(currentProduct.originalPrice || product.originalPrice)}
            </span>
          )}
        </div>
        {/* Botão fixo de adicionar ao carrinho */}
        <div className="mt-3">
          {showQuantitySelector ? (
            <div className="flex items-center space-x-1 bg-gray-100 dark:bg-gray-800 rounded-lg px-2 py-1 justify-center">
              <button
                onClick={handleDecrement}
                className="text-primary-600 hover:bg-primary-100 p-1 rounded transition-colors"
                title="Diminuir"
              >
                <MinusIcon className="w-4 h-4" />
              </button>
              <span className="text-primary-600 font-semibold min-w-[20px] text-center text-sm">
                {tempQuantity}
              </span>
              <button
                onClick={handleIncrement}
                className="text-primary-600 hover:bg-primary-100 p-1 rounded transition-colors"
                title="Aumentar"
              >
                <PlusIcon className="w-4 h-4" />
              </button>
              <button
                onClick={handleConfirmQuantity}
                className="text-green-600 hover:bg-green-100 p-1 rounded transition-colors ml-1"
                title="Confirmar"
              >
                <CheckIcon className="w-4 h-4" />
              </button>
              <button
                onClick={() => { setTempQuantity(1); removeItem(productId); setShowQuantitySelector(false); }}
                className="text-red-600 hover:bg-red-100 p-1 rounded transition-colors"
                title="Remover do carrinho"
              >
                <XMarkIcon className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button 
              onClick={handleAddToCart}
              className="bg-primary-600 hover:bg-primary-700 text-white w-full p-2 rounded-lg transition-colors mt-2"
            >
              Adicionar ao carrinho
            </button>
          )}
        </div>
        
        {/* Variations Selector */}
        {hasVariations && (
          <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
            {showVariations ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                    Escolha as opções
                  </h4>
                  <button
                    onClick={handleCloseVariations}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <XMarkIcon className="w-4 h-4" />
                  </button>
                </div>
                <VariationSelector
                  product={product}
                  selectedVariation={selectedVariation}
                  onVariationChange={handleVariationChange}
                  compact={true}
                />
              </div>
            ) : (
              <button
                onClick={() => setShowVariations(true)}
                className="w-full text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 text-center py-1"
              >
                {selectedVariation ? 
                  `${Object.values(selectedVariation.attributes).join(' • ')} - Alterar` : 
                  'Escolher opções'
                }
              </button>
            )}
          </div>
        )}
      </div>
      {/* Quick View Modal */}
        <ProductQuickView
          product={product}
          isOpen={isQuickViewOpen}
          onClose={() => setIsQuickViewOpen(false)}
          onAddToCart={handleQuickViewAddToCart}
          onViewDetails={handleViewDetails}
        />
    </motion.div>
  );
};

export default ProductCard;
