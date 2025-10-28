import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { catalogService } from '@stores/catalogStore';
import ProductImage from '@components/ui/ProductImage';
import { 
  HeartIcon, 
  ShoppingCartIcon, 
  EyeIcon,
  StarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon,
  MinusIcon,
  CheckIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import useCartStore from '@stores/cartStore';
import ProductQuickView from '../catalog/ProductQuickView';

const ProductShelf = ({ title, subtitle, products: propProducts, viewAllLink }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const addItem = useCartStore((s) => s.addItem);
  const updateItem = useCartStore((s) => s.updateItem);
  const removeItem = useCartStore((s) => s.removeItem);
  const items = useCartStore((s) => s.items);
  const [favorites, setFavorites] = useState(new Set());
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [quantitySelectors, setQuantitySelectors] = useState({});
  const [tempQuantities, setTempQuantities] = useState({});

  // Buscar produtos da API Allon ao montar o componente
  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        
        // Se produtos foram passados como prop, usar eles
        if (propProducts && propProducts.length > 0) {
          setProducts(propProducts);
          setLoading(false);
          return;
        }

        // Buscar produtos reais da API Allon usando endpoint padrão
        const result = await catalogService.getProducts({
          store_code: 'htorres',
          page: 1,
          perpage: 12,
          ecommerce: true // Filtrar apenas produtos do e-commerce
        });
        
        if (result.success && result.data && result.data.length > 0) {
          // Usar produtos já processados com estrutura pai-filho do catalogStore
          setProducts(result.data);
        } else {
          // Se não houver produtos, mostrar array vazio
          console.log('Nenhum produto encontrado no endpoint /store/product');
          setProducts([]);
        }
      } catch (error) {
        console.error('Erro ao carregar produtos:', error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, [propProducts]);

  const displayProducts = products;
  const itemsPerView = 4;
  const maxIndex = Math.max(0, displayProducts.length - itemsPerView);

  const nextSlide = () => {
    setCurrentIndex(prev => Math.min(prev + 1, maxIndex));
  };

  const prevSlide = () => {
    setCurrentIndex(prev => Math.max(prev - 1, 0));
  };

  const toggleFavorite = (productId) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(productId)) {
        newFavorites.delete(productId);
      } else {
        newFavorites.add(productId);
      }
      return newFavorites;
    });
  };

  const handleAddToCart = (product, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    
    const cartItem = items.find(item => item.id === product.id);
    
    if (cartItem) {
      // Se já está no carrinho, mostrar seletor de quantidade
      setQuantitySelectors(prev => ({
        ...prev,
        [product.id]: cartItem.quantity
      }));
      setTempQuantities(prev => ({
        ...prev,
        [product.id]: cartItem.quantity
      }));
    } else {
      // Se não está no carrinho, mostrar seletor de quantidade (não adicionar direto)
      setQuantitySelectors(prev => ({
        ...prev,
        [product.id]: 1
      }));
      setTempQuantities(prev => ({
        ...prev,
        [product.id]: 1
      }));
    }
  };

  const handleTempQuantityChange = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      setTempQuantities(prev => ({
        ...prev,
        [productId]: 1
      }));
    } else {
      setTempQuantities(prev => ({
        ...prev,
        [productId]: newQuantity
      }));
    }
  };

  const handleIncrement = (productId) => {
    const currentQuantity = tempQuantities[productId] || 1;
    handleTempQuantityChange(productId, currentQuantity + 1);
  };

  const handleDecrement = (productId) => {
    const currentQuantity = tempQuantities[productId] || 1;
    handleTempQuantityChange(productId, currentQuantity - 1);
  };

  const handleConfirmQuantity = (productId) => {
    const newQuantity = tempQuantities[productId] || 1;
    
    if (newQuantity <= 0) {
      removeItem(productId);
      setQuantitySelectors(prev => {
        const newState = { ...prev };
        delete newState[productId];
        return newState;
      });
      setTempQuantities(prev => {
        const newState = { ...prev };
        delete newState[productId];
        return newState;
      });
    } else {
      const cartItem = items.find(item => item.id === productId);
      
      if (cartItem) {
        // Se já está no carrinho, atualizar quantidade
        updateItem(productId, newQuantity);
      } else {
        // Se não está no carrinho, adicionar com a quantidade especificada
        const product = displayProducts.find(p => p.id === productId);
        if (product) {
          addItem({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: newQuantity,
          });
        }
      }
      
      setQuantitySelectors(prev => ({
        ...prev,
        [productId]: newQuantity
      }));
      setTempQuantities(prev => {
        const newState = { ...prev };
        delete newState[productId];
        return newState;
      });
    }
  };

  const handleCancelQuantity = (productId) => {
    setQuantitySelectors(prev => {
      const newState = { ...prev };
      delete newState[productId];
      return newState;
    });
    setTempQuantities(prev => {
      const newState = { ...prev };
      delete newState[productId];
      return newState;
    });
  };

  const handleOpenQuickView = (product, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    console.log('ProductShelf handleOpenQuickView called, product:', product);
    setQuickViewProduct(product);
    setIsQuickViewOpen(true);
  };

  const handleCloseQuickView = () => {
    setIsQuickViewOpen(false);
    setQuickViewProduct(null);
  };

  const handleQuickViewAddToCart = () => {
    if (quickViewProduct) {
      addItem({
        id: quickViewProduct.id,
        name: quickViewProduct.name,
        price: quickViewProduct.price,
        image: quickViewProduct.image,
        quantity: 1,
      });
    }
    handleCloseQuickView();
  };

  const handleQuickViewViewDetails = () => {
    // Navegar para a página do produto
    window.location.href = `/produto/${quickViewProduct.id}`;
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
      default:
        return 'bg-gray-500';
    }
  };


  return (
    <section className="py-16 bg-white dark:bg-gray-800">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {title || "Produtos em Destaque"}
            </h2>
            {subtitle && (
              <p className="text-gray-600 dark:text-gray-300">
                {subtitle}
              </p>
            )}
          </div>
          
          {viewAllLink && (
            <Link
              to={viewAllLink}
              className="text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 font-semibold flex items-center"
            >
              Ver Todos
              <svg className="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          )}
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-gray-200 dark:bg-gray-700 rounded-xl h-96 animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            {/* Products Carousel */}
            <div className="relative">
              {/* Navigation Buttons */}
              {currentIndex > 0 && (
            <button
              onClick={prevSlide}
              className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 bg-white dark:bg-gray-700 shadow-lg rounded-full p-2 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
            >
              <ChevronLeftIcon className="w-6 h-6 text-gray-600 dark:text-gray-300" />
            </button>
          )}
          
          {currentIndex < maxIndex && (
            <button
              onClick={nextSlide}
              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 bg-white dark:bg-gray-700 shadow-lg rounded-full p-2 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
            >
              <ChevronRightIcon className="w-6 h-6 text-gray-600 dark:text-gray-300" />
            </button>
          )}

          {/* Products Grid */}
          <div className="overflow-hidden">
            <motion.div
              className="flex gap-6 h-[420px]"
              animate={{ x: -currentIndex * (100 / itemsPerView) + '%' }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              style={{ width: `${(displayProducts.length / itemsPerView) * 100}%` }}
            >
              {displayProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex-shrink-0 h-full"
                  style={{ width: `${100 / displayProducts.length}%` }}
                >
                  <motion.div
                    whileHover={{ y: -5 }}
                    className="bg-white dark:bg-gray-700 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group h-full flex flex-col"
                  >
                    {/* Product Image - TAMANHO FIXO */}
                    <div className="relative w-full h-64 overflow-hidden flex-shrink-0">
                      <ProductImage
                        product={product}
                        width="100%"
                        height={256}
                        quality="medium"
                        className="w-full h-full group-hover:scale-105 transition-transform duration-300"
                      />
                      
                      {/* Badge */}
                      {product.badge && (
                        <div className={`absolute top-3 left-3 ${getBadgeColor(product.badge)} text-white text-xs font-semibold px-2 py-1 rounded-full`}>
                          {product.badge}
                        </div>
                      )}
                      
                      {/* Discount */}
                      {product.discount && (
                        <div className="absolute top-3 right-3 bg-red-500 text-white text-xs font-semibold px-2 py-1 rounded-full">
                          -{product.discount}%
                        </div>
                      )}
                      
                      {/* Quick Actions */}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => toggleFavorite(product.id)}
                            className="bg-white/90 hover:bg-white text-gray-800 p-2 rounded-full transition-colors"
                          >
                            {favorites.has(product.id) ? (
                              <HeartSolidIcon className="w-5 h-5 text-red-500" />
                            ) : (
                              <HeartIcon className="w-5 h-5" />
                            )}
                          </button>
                          
                          <button
                            onClick={(e) => handleOpenQuickView(product, e)}
                            className="bg-white/90 hover:bg-white text-gray-800 p-2 rounded-full transition-colors"
                          >
                            <EyeIcon className="w-5 h-5" />
                          </button>
                          
                          {quantitySelectors[product.id] ? (
                            <div className="flex items-center space-x-1 bg-primary-600 rounded-full px-2 py-1">
                              <button
                                onClick={() => handleDecrement(product.id)}
                                className="text-white hover:bg-primary-700 p-1 rounded-full transition-colors"
                              >
                                <MinusIcon className="w-4 h-4" />
                              </button>
                              <span className="text-white font-semibold min-w-[20px] text-center text-sm">
                                {tempQuantities[product.id] || 1}
                              </span>
                              <button
                                onClick={() => handleIncrement(product.id)}
                                className="text-white hover:bg-primary-700 p-1 rounded-full transition-colors"
                              >
                                <PlusIcon className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleConfirmQuantity(product.id)}
                                className="text-white hover:bg-green-600 p-1 rounded-full transition-colors ml-1"
                                title="Confirmar"
                              >
                                <CheckIcon className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleCancelQuantity(product.id)}
                                className="text-white hover:bg-red-600 p-1 rounded-full transition-colors"
                                title="Cancelar"
                              >
                                <XMarkIcon className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <button 
                              onClick={(e) => handleAddToCart(product, e)} 
                              className="bg-primary-600 hover:bg-primary-700 text-white p-2 rounded-full transition-colors"
                            >
                              <ShoppingCartIcon className="w-5 h-5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    {/* Product Info */}
                    <div className="p-4 flex flex-col flex-grow">
                      <Link
                        to={`/produto/${product.id}`}
                        className="block hover:text-primary-600 dark:hover:text-primary-400 transition-colors mb-2"
                      >
                        <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-2 min-h-[3rem] flex items-center">
                          {product.name}
                        </h3>
                      </Link>
                      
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
                        {product.hasVariations && product.precoMax && product.precoMax !== product.preco ? (
                          // Mostrar range de preços para produtos com variações
                          <span className="text-lg font-bold text-gray-900 dark:text-white">
                            {formatPrice(product.preco)} - {formatPrice(product.precoMax)}
                          </span>
                        ) : (
                          // Mostrar preço único
                          <span className="text-lg font-bold text-gray-900 dark:text-white">
                            {formatPrice(product.preco || product.price || 0)}
                          </span>
                        )}
                        {(product.originalPrice || product.precoOriginal) && (
                          <span className="text-sm text-gray-500 dark:text-gray-400 line-through">
                            {formatPrice(product.originalPrice || product.precoOriginal)}
                          </span>
                        )}
                      </div>
                      
                      {/* Variations indicator */}
                      {product.hasVariations && product.variations && product.variations.length > 1 && (
                        <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {product.variations.length} variações disponíveis
                          </p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
          </>
        )}
      </div>

      {/* Quick View Modal */}
      <ProductQuickView
        product={quickViewProduct}
        isOpen={isQuickViewOpen}
        onClose={handleCloseQuickView}
        onAddToCart={handleQuickViewAddToCart}
        onViewDetails={handleQuickViewViewDetails}
      />
    </section>
  );
};

export default ProductShelf;
