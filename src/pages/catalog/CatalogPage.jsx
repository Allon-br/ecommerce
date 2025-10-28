import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { catalogService } from '@stores/catalogStore';
import { toast } from 'react-hot-toast';
import { 
  FunnelIcon, 
  Squares2X2Icon, 
  ListBulletIcon,
  MagnifyingGlassIcon,
  AdjustmentsHorizontalIcon,
  PlusIcon,
  MinusIcon,
  ShoppingCartIcon,
  CheckIcon,
  XMarkIcon,
  StarIcon
} from '@heroicons/react/24/outline';
import useCartStore from '@stores/cartStore';
const ProductCard = ({ product, layout = 'grid' }) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [showQuantitySelector, setShowQuantitySelector] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [tempQuantity, setTempQuantity] = useState(1);
  const addItem = useCartStore((s) => s.addItem);
  const updateItem = useCartStore((s) => s.updateItem);
  const removeItem = useCartStore((s) => s.removeItem);
  const items = useCartStore((s) => s.items);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price);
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

  // Verificar se o produto já está no carrinho
  const cartItem = items.find(item => item.id === product.id);

  const handleAddToCart = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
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
      removeItem(product.id);
      setShowQuantitySelector(false);
      setQuantity(1);
      setTempQuantity(1);
    } else {
      if (cartItem) {
        // Se já está no carrinho, atualizar quantidade
        updateItem(product.id, { quantity: tempQuantity });
      } else {
        // Se não está no carrinho, adicionar com a quantidade especificada
        addItem({
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          quantity: tempQuantity,
        });
      }
      setQuantity(tempQuantity);
      setShowQuantitySelector(false);
    }
  };

  const handleCancelQuantity = () => {
    setShowQuantitySelector(false);
    setTempQuantity(quantity);
  };

  const productId = product.id || product.ean;
  const productName = product.nome || product.name;
  const productImage = product.imagem || product.image || 'https://via.placeholder.com/300';
  const productPrice = parseFloat(product.preco || product.price || 0);

  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group h-full flex flex-col"
    >
      {/* Product Image - TAMANHO FIXO */}
      <Link to={`/produto/${productId}`} className="relative w-full h-64 overflow-hidden flex-shrink-0">
        <img
          src={productImage}
          alt={productName}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        
        {/* Badge */}
        {product.badge && (
          <div className={`absolute top-3 left-3 ${getBadgeColor(product.badge)} text-white text-xs font-semibold px-2 py-1 rounded-full`}>
            {product.badge}
          </div>
        )}
        
        {/* Discount */}
        {product.desconto && (
          <div className="absolute top-3 right-3 bg-red-500 text-white text-xs font-semibold px-2 py-1 rounded-full">
            -{product.desconto}%
          </div>
        )}
      </Link>
      
      {/* Product Info */}
      <div className="p-4 flex flex-col flex-grow">
        <Link to={`/produto/${productId}`}>
          <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-2 min-h-[3rem] flex items-center mb-2 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
            {productName}
          </h3>
        </Link>
        
        {/* Rating */}
        <div className="flex items-center mb-2">
          <div className="flex items-center">
            {[...Array(5)].map((_, i) => (
              <svg
                key={i}
                className={`w-4 h-4 ${
                  i < Math.floor(product.rating)
                    ? 'text-yellow-400 fill-current'
                    : 'text-gray-300 dark:text-gray-600'
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976-2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                />
              </svg>
            ))}
          </div>
          <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">
            ({product.reviews})
          </span>
        </div>
        
        {/* Price - Always at bottom */}
        <div className="flex items-center space-x-2">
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

        {/* Add to cart button */}
        {showQuantitySelector ? (
          <div className="mt-3 flex items-center justify-center space-x-1 bg-primary-600 rounded-lg px-2 py-2">
            <button
              onClick={handleDecrement}
              className="text-white hover:bg-primary-700 p-1 rounded transition-colors"
            >
              <MinusIcon className="w-4 h-4" />
            </button>
            <span className="text-white font-semibold min-w-[20px] text-center text-sm">
              {tempQuantity}
            </span>
            <button
              onClick={handleIncrement}
              className="text-white hover:bg-primary-700 p-1 rounded transition-colors"
            >
              <PlusIcon className="w-4 h-4" />
            </button>
            <button
              onClick={handleConfirmQuantity}
              className="text-white hover:bg-green-600 p-1 rounded transition-colors ml-1"
              title="Confirmar"
            >
              <CheckIcon className="w-4 h-4" />
            </button>
            <button
              onClick={handleCancelQuantity}
              className="text-white hover:bg-red-600 p-1 rounded transition-colors"
              title="Cancelar"
            >
              <XMarkIcon className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={handleAddToCart}
            className="mt-3 w-full bg-primary-600 hover:bg-primary-700 text-white py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <ShoppingCartIcon className="w-4 h-4" />
            Adicionar ao carrinho
          </button>
        )}
      </div>
    </motion.div>
  );
};

// Componente FilterSidebar inline
const FilterSidebar = ({ categories, brands, selectedCategories, setSelectedCategories, selectedBrands, setSelectedBrands }) => {
  const [expandedSections, setExpandedSections] = useState({
    price: true,
    categories: true,
    brands: true,
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 sticky top-4">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
        Filtros
      </h2>
      
      {/* Price Range */}
      <div className="border-b border-gray-200 dark:border-gray-700 pb-6 mb-6">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
          Faixa de Preço
        </h3>
        <div className="space-y-4">
          <input
            type="range"
            min="0"
            max="10000"
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
          />
          <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
            <span>R$ 0</span>
            <span>R$ 10.000+</span>
          </div>
        </div>
      </div>

      {/* Categories */}
      <div className="border-b border-gray-200 dark:border-gray-700 pb-6 mb-6">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
          Categorias
        </h3>
        <div className="space-y-3 max-h-64 overflow-y-auto">
          {categories && categories.length > 0 ? (
            categories.map((cat) => (
              <label key={cat.idprodutocategorian2} className="flex items-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded">
                <input 
                  type="checkbox" 
                  className="mr-3"
                  checked={selectedCategories.includes(cat.idprodutocategorian2)}
                  onChange={() => {
                    if (selectedCategories.includes(cat.idprodutocategorian2)) {
                      setSelectedCategories([]);
                    } else {
                      setSelectedCategories([cat.idprodutocategorian2]);
                    }
                  }}
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">{cat.categorian2}</span>
              </label>
            ))
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400">Carregando...</p>
          )}
        </div>
      </div>

      {/* Brands */}
      <div>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
          Marcas
        </h3>
        <div className="space-y-3 max-h-64 overflow-y-auto">
          {brands && brands.length > 0 ? (
            brands.slice(0, 20).map((brand) => (
              <label key={brand.idmarca} className="flex items-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded">
                <input 
                  type="checkbox" 
                  className="mr-3"
                  checked={selectedBrands.includes(brand.idmarca)}
                  onChange={() => {
                    if (selectedBrands.includes(brand.idmarca)) {
                      setSelectedBrands([]);
                    } else {
                      setSelectedBrands([brand.idmarca]);
                    }
                  }}
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">{brand.nomemarca}</span>
              </label>
            ))
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400">Carregando...</p>
          )}
        </div>
      </div>
    </div>
  );
};

const CatalogPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('price-low');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  // Estados para filtros dinâmicos
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [priceRange, setPriceRange] = useState([0, 10000]);

  // Carregar categorias e marcas ao montar
  useEffect(() => {
    const loadFilters = async () => {
      try {
        // Buscar categorias
        const categoriesResult = await catalogService.getCategories(2, 'htorres');
        if (categoriesResult.success && categoriesResult.data) {
          setCategories(categoriesResult.data);
        }
        
        // Buscar marcas
        const brandsResult = await catalogService.getBrands('htorres');
        if (brandsResult.success && brandsResult.data) {
          setBrands(brandsResult.data.filter(b => b.nomemarca)); // Filtrar marcas sem nome
        }
      } catch (error) {
        console.error('Erro ao carregar filtros:', error);
      }
    };
    
    loadFilters();
  }, []);

  // Buscar produtos da API Allon
  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        
        const params = {
          page: currentPage,
          perpage: 20,
          store_code: 'htorres'
        };

        // Se houver busca, adicionar ao parâmetro
        if (searchQuery.trim()) {
          params.query = searchQuery;
        }
        
        // Filtrar por categoria
        if (selectedCategories.length > 0) {
          params.idprodutocategoria = selectedCategories[0]; // API aceita apenas uma categoria
        }
        
        // Filtrar por marca
        if (selectedBrands.length > 0) {
          params.idmarca = selectedBrands[0]; // API aceita apenas uma marca
        }

        // Buscar produtos reais da API Allon
        const result = await catalogService.getProducts(params);
        
        if (result.success && result.data) {
          // result.data já vem processado pelo catalogStore com variações expandidas
          const mappedProducts = result.data;
          
          // Ordenar produtos conforme seleção
          if (sortBy === 'price-low') {
            mappedProducts.sort((a, b) => a.price - b.price);
          } else if (sortBy === 'price-high') {
            mappedProducts.sort((a, b) => b.price - a.price);
          }
          
          setProducts(mappedProducts);
          setTotalPages(result.totalPages || 1);
        } else {
          console.warn('Nenhum produto retornado da API');
          setProducts([]);
          setTotalPages(1);
        }
      } catch (error) {
        console.error('Erro ao carregar produtos:', error);
        setProducts([]);
        toast.error('Erro ao carregar produtos. Tente novamente mais tarde.');
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, [currentPage, searchQuery, sortBy, selectedCategories, selectedBrands]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSearchParams({ q: searchQuery });
    } else {
      setSearchParams({});
    }
  };

  const sortOptions = [
    { value: 'price-low', label: 'Menor Preço' },
    { value: 'price-high', label: 'Maior Preço' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Title and Results Count */}
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
                {searchQuery ? `Resultados para "${searchQuery}"` : 'Todos os Produtos'}
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                {loading ? 'Carregando...' : `${products.length} produtos encontrados`}
              </p>
            </div>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="flex-1 max-w-md">
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar produtos..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Filters Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors lg:hidden"
            >
              <AdjustmentsHorizontalIcon className="w-5 h-5" />
              Filtros
            </button>

            <div className="hidden lg:flex items-center gap-2 text-gray-700 dark:text-gray-300">
              <FunnelIcon className="w-5 h-5" />
              <span className="text-sm">Filtros</span>
            </div>

            <div className="flex items-center gap-4">
              {/* Sort Buttons - Design Moderno */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600 dark:text-gray-400 hidden sm:block">
                  Ordenar por:
                </span>
                <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                  {sortOptions.map(option => (
                    <button
                      key={option.value}
                      onClick={() => setSortBy(option.value)}
                      className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                        sortBy === option.value
                          ? 'bg-white dark:bg-gray-600 text-primary-600 dark:text-primary-400 shadow-sm'
                          : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* View Mode Toggle */}
              <div className="flex items-center bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-md transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-white dark:bg-gray-600 text-primary-600 dark:text-primary-400 shadow-sm'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                  }`}
                >
                  <Squares2X2Icon className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-md transition-colors ${
                    viewMode === 'list'
                      ? 'bg-white dark:bg-gray-600 text-primary-600 dark:text-primary-400 shadow-sm'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                  }`}
                >
                  <ListBulletIcon className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex gap-8">
          {/* Sidebar Filters */}
          <div className={`${showFilters ? 'block' : 'hidden'} lg:block w-full lg:w-64 flex-shrink-0`}>
            <FilterSidebar 
              categories={categories}
              brands={brands}
              selectedCategories={selectedCategories}
              setSelectedCategories={setSelectedCategories}
              selectedBrands={selectedBrands}
              setSelectedBrands={setSelectedBrands}
            />
          </div>

          {/* Products */}
          <div className="flex-1">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="bg-white dark:bg-gray-800 rounded-xl p-4 animate-pulse">
                    <div className="aspect-square bg-gray-200 dark:bg-gray-700 rounded-lg mb-4"></div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3 mb-4"></div>
                    <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id || product.idproduto} product={product} />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {products.map((product) => (
                  <ProductCard key={product.id || product.idproduto} product={product} layout="list" />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CatalogPage;