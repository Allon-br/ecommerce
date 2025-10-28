import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShoppingCartIcon,
  HeartIcon,
  ShareIcon,
  TruckIcon,
  ShieldCheckIcon,
  ArrowLeftIcon,
  StarIcon,
  CheckCircleIcon,
  XCircleIcon,
  TagIcon,
  CubeIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon, StarIcon as StarSolidIcon } from '@heroicons/react/24/solid';
import ProductImage from '@components/ui/ProductImage';
import useCartStore from '@stores/cartStore';
import useCatalogStore from '@stores/catalogStore';
import LoadingSpinner from '@components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

const formatPrice = (price) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(price || 0);
};

const ProductDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [mainProduct, setMainProduct] = useState(null);
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [activeTab, setActiveTab] = useState('description');

  const addItem = useCartStore((s) => s.addItem);
  const { getProductById } = useCatalogStore();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const result = await getProductById(id);
        
        if (result.success && result.data && result.data.length > 0) {
          const productData = result.data[0];
          setMainProduct(productData);
          
          // Se o produto tem variações, usar a estrutura de variations
          if (productData.hasVariations && productData.variations && productData.variations.length > 0) {
            setProducts(productData.variations);
            setSelectedProduct(productData.variations[0]);
          } else {
            // Produto simples sem variações
            setProducts([productData]);
            setSelectedProduct(productData);
          }
        } else {
          toast.error('Produto não encontrado');
          navigate('/catalogo');
        }
      } catch (error) {
        console.error('Erro ao carregar produto:', error);
        toast.error('Erro ao carregar produto');
        navigate('/catalogo');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id, getProductById, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!selectedProduct) {
    return null;
  }

  const currentProduct = selectedProduct;
  
  // Verificar se tem variações: ou há múltiplos produtos OU o produto atual tem características
  const hasVariations = products.length > 1 || 
    (currentProduct.caracteristicas && currentProduct.caracteristicas.length > 0);

  // DEBUG - Remover depois
  console.log('🔍 DEBUG ProductDetailsPage:', {
    mainProduct,
    currentProduct,
    productsLength: products.length,
    hasVariations,
    caracteristicas: currentProduct.caracteristicas,
    allProducts: products
  });

  // Usar apenas o valor de comércio
  const finalPrice = parseFloat(currentProduct.vlrvendaecommerce || currentProduct.price || currentProduct.preco || 0);
  const originalPrice = null;
  const discount = 0;

  // Estoque - usar o campo já processado
  const stock = Number(currentProduct.stock ?? currentProduct.estoque ?? currentProduct.quantidade ?? 0);
  const isInStock = stock && stock > 0;

  // Imagens
  const imageUrl = currentProduct.imagemurl || currentProduct.imagem;
  const images = imageUrl ? [imageUrl] : [];

  const handleAddToCart = () => {
    if (!isInStock) {
      toast.error('Produto fora de estoque');
      return;
    }

    const itemData = {
      id: currentProduct.idproduto,
      productId: currentProduct.idproduto,
      idvariacaoproduto: currentProduct.idvariacaoproduto,
      name: currentProduct.nome,
      price: finalPrice,
      image: imageUrl,
      quantity: quantity,
      sku: currentProduct.sku || currentProduct.codigosku,
      estoque: stock,
    };

    addItem(itemData);
    toast.success(`${quantity}x ${currentProduct.nome} adicionado ao carrinho!`);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: currentProduct.nome,
          text: currentProduct.descricao || currentProduct.nome,
          url: window.location.href,
        });
      } catch (error) {
        console.log('Erro ao compartilhar:', error);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copiado para a área de transferência!');
    }
  };

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Botão Voltar */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 mb-6 transition-colors"
        >
          <ArrowLeftIcon className="w-5 h-5" />
          Voltar
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Galeria de Imagens */}
          <div className="space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative aspect-square bg-gray-100 dark:bg-gray-800 rounded-2xl overflow-hidden"
            >
              <ProductImage
                product={currentProduct}
                alt={currentProduct.nome}
                className="w-full h-full"
                imageClassName="w-full h-full object-cover"
                size="large"
              />

              {discount > 0 && (
                <div className="absolute top-4 right-4 bg-red-500 text-white text-sm font-bold px-3 py-2 rounded-full shadow-lg z-10">
                  -{discount}%
                </div>
              )}

              {!isInStock && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-10">
                  <div className="bg-gray-900 text-white px-6 py-3 rounded-xl font-semibold text-lg">
                    Produto Esgotado
                  </div>
                </div>
              )}
            </motion.div>

            {/* Miniaturas (se houver mais imagens no futuro) */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                      selectedImage === idx
                        ? 'border-primary-500'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-400'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${currentProduct.nome} ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Informações do Produto */}
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="space-y-6"
            >
              {/* Categoria/Marca */}
              {currentProduct.marca && (
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <TagIcon className="w-4 h-4" />
                  <span>{currentProduct.marca}</span>
                </div>
              )}

              {/* Título */}
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-2">
                  {mainProduct?.nome || currentProduct.nome}
                </h1>
                
                {(currentProduct.sku || currentProduct.codigosku || currentProduct.ean) && (
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    SKU: {currentProduct.sku || currentProduct.codigosku || currentProduct.ean}
                  </p>
                )}
              </div>

              {/* Avaliações (placeholder) */}
              <div className="flex items-center gap-2">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <StarSolidIcon
                      key={i}
                      className={`w-5 h-5 ${
                        i < 4 ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  4.0 (128 avaliações)
                </span>
              </div>

              {/* Status de Estoque */}
              <div className="flex items-center gap-2">
                {isInStock ? (
                  <>
                    <CheckCircleIcon className="w-6 h-6 text-green-500" />
                    <span className="text-green-600 dark:text-green-400 font-semibold">
                      Em estoque ({stock} unidades)
                    </span>
                  </>
                ) : (
                  <>
                    <XCircleIcon className="w-6 h-6 text-red-500" />
                    <span className="text-red-600 dark:text-red-400 font-semibold">
                      Fora de estoque
                    </span>
                  </>
                )}
              </div>

              {/* Preço */}
              <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                {originalPrice && (
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm text-gray-500 dark:text-gray-400">De:</span>
                    <span className="text-lg text-gray-500 dark:text-gray-400 line-through">
                      {formatPrice(originalPrice)}
                    </span>
                  </div>
                )}
                <div className="flex items-baseline gap-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Por:</span>
                  <span className="text-4xl font-bold text-primary-600 dark:text-primary-400">
                    {formatPrice(finalPrice)}
                  </span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                  ou 12x de {formatPrice(finalPrice / 12)} sem juros
                </p>
                {discount > 0 && (
                  <div className="mt-3 inline-block bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 px-3 py-1 rounded-full text-sm font-semibold">
                    Economize {formatPrice(originalPrice - finalPrice)}
                  </div>
                )}
              </div>

              {/* Variações */}
              {hasVariations && (
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <CubeIcon className="w-5 h-5" />
                    Selecione as opções
                  </h3>
                  
                  {/* Agrupar variações por propriedade (COR, TAMANHO, etc.) */}
                  {(() => {
                    // Agrupa todas as variações por propriedade e atributo
                    const attributeGroups = {};
                    products.forEach(variation => {
                      if (variation.caracteristicas && variation.caracteristicas.length > 0) {
                        variation.caracteristicas.forEach(carac => {
                          const prop = carac.propriedade || 'VARIAÇÃO';
                          if (!attributeGroups[prop]) attributeGroups[prop] = [];
                          attributeGroups[prop].push({
                            atributo: carac.atributo,
                            cor: carac.cor,
                            variation: variation
                          });
                        });
                      }
                    });
                    // Remover duplicatas por atributo
                    Object.keys(attributeGroups).forEach(prop => {
                      const seen = new Set();
                      attributeGroups[prop] = attributeGroups[prop].filter(item => {
                        if (seen.has(item.atributo)) return false;
                        seen.add(item.atributo);
                        return true;
                      });
                    });
                    return Object.entries(attributeGroups).map(([propriedade, valores]) => (
                      <div key={propriedade} className="space-y-2">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300 capitalize">
                          {propriedade.toLowerCase()}:
                        </label>
                        {propriedade === 'COR' ? (
                          <div className="flex flex-wrap gap-2">
                            {valores.map((item, idx) => {
                              const variation = item.variation;
                              const isSelected = variation?.idvariacaoproduto === currentProduct.idvariacaoproduto ||
                                                 variation?.idproduto === currentProduct.idproduto;
                              const varStock = Number(variation?.stock ?? variation?.estoque ?? variation?.quantidade ?? 0);
                              const varInStock = varStock > 0;
                              return (
                                <button
                                  key={idx}
                                  onClick={() => variation && setSelectedProduct(variation)}
                                  disabled={!varInStock}
                                  className={`group relative flex flex-col items-center gap-2 p-2 border-2 rounded-lg transition-all ${
                                    isSelected
                                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                                      : varInStock
                                      ? 'border-gray-200 dark:border-gray-700 hover:border-gray-400'
                                      : 'border-gray-200 dark:border-gray-700 opacity-50 cursor-not-allowed'
                                  }`}
                                  title={item.atributo}
                                >
                                  <div
                                    className={`w-10 h-10 rounded-full border-2 ${
                                      isSelected ? 'border-primary-500' : 'border-gray-300 dark:border-gray-600'
                                    }`}
                                    style={{ backgroundColor: item.cor || '#9CA3AF' }}
                                  />
                                  <span className="text-xs font-medium text-gray-900 dark:text-white capitalize">
                                    {item.atributo}
                                  </span>
                                  {!varInStock && (
                                    <span className="text-xs text-red-500">Esgotado</span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {valores.map((item, idx) => {
                              const variation = item.variation;
                              const isSelected = variation?.idvariacaoproduto === currentProduct.idvariacaoproduto ||
                                                 variation?.idproduto === currentProduct.idproduto;
                              const varStock = Number(variation?.stock ?? variation?.estoque ?? variation?.quantidade ?? 0);
                              const varInStock = varStock > 0;
                              return (
                                <button
                                  key={idx}
                                  onClick={() => variation && setSelectedProduct(variation)}
                                  disabled={!varInStock}
                                  className={`min-w-[60px] px-4 py-2 border-2 rounded-lg transition-all font-medium ${
                                    isSelected
                                      ? 'border-primary-500 bg-primary-500 text-white'
                                      : varInStock
                                      ? 'border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white hover:border-primary-500'
                                      : 'border-gray-200 dark:border-gray-700 text-gray-400 line-through cursor-not-allowed'
                                  }`}
                                >
                                  {item.atributo}
                                  {!varInStock && (
                                    <span className="block text-xs text-red-500">Esgotado</span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    ));
                  })()}
                </div>
              )}

              {/* Quantidade */}
              <div className="space-y-3">
                <label className="font-semibold text-gray-900 dark:text-white block">
                  Quantidade:
                </label>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-12 h-12 border-2 border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors font-semibold text-lg"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Math.min(stock, parseInt(e.target.value) || 1)))}
                    className="w-24 h-12 text-center border-2 border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-semibold text-lg"
                    min="1"
                    max={stock}
                  />
                  <button
                    onClick={() => setQuantity(Math.min(stock, quantity + 1))}
                    disabled={quantity >= stock}
                    className="w-12 h-12 border-2 border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    +
                  </button>
                  {stock > 0 && stock <= 10 && (
                    <span className="text-sm text-orange-600 dark:text-orange-400 font-medium">
                      Apenas {stock} disponíveis
                    </span>
                  )}
                </div>
              </div>

              {/* Botões de Ação */}
              <div className="flex gap-3">
                <button
                  onClick={handleAddToCart}
                  disabled={!isInStock}
                  className="flex-1 py-4 px-6 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 text-lg"
                >
                  <ShoppingCartIcon className="w-6 h-6" />
                  {isInStock ? 'Adicionar ao Carrinho' : 'Produto Esgotado'}
                </button>

                <button
                  onClick={() => setIsFavorite(!isFavorite)}
                  className="w-16 h-16 border-2 border-gray-300 dark:border-gray-600 rounded-xl hover:border-primary-500 dark:hover:border-primary-400 transition-colors flex items-center justify-center"
                  aria-label="Adicionar aos favoritos"
                >
                  {isFavorite ? (
                    <HeartSolidIcon className="w-7 h-7 text-red-500" />
                  ) : (
                    <HeartIcon className="w-7 h-7 text-gray-700 dark:text-gray-300" />
                  )}
                </button>

                <button
                  onClick={handleShare}
                  className="w-16 h-16 border-2 border-gray-300 dark:border-gray-600 rounded-xl hover:border-primary-500 dark:hover:border-primary-400 transition-colors flex items-center justify-center"
                  aria-label="Compartilhar produto"
                >
                  <ShareIcon className="w-7 h-7 text-gray-700 dark:text-gray-300" />
                </button>
              </div>

              {/* Informações de Entrega e Garantia */}
              <div className="space-y-3 border-t border-gray-200 dark:border-gray-700 pt-6">
                <div className="flex items-start gap-3 text-gray-700 dark:text-gray-300">
                  <TruckIcon className="w-6 h-6 text-primary-600 flex-shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold">Frete Grátis</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Para compras acima de R$ 199,00 · Receba em até 7 dias úteis
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-gray-700 dark:text-gray-300">
                  <ShieldCheckIcon className="w-6 h-6 text-primary-600 flex-shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold">Compra 100% Segura</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Seus dados protegidos · Garantia de 30 dias
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Tabs de Informações Adicionais */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-12"
        >
          <div className="border-b border-gray-200 dark:border-gray-700">
            <div className="flex gap-8">
              <button
                onClick={() => setActiveTab('description')}
                className={`pb-4 px-2 font-semibold transition-colors relative ${
                  activeTab === 'description'
                    ? 'text-primary-600 dark:text-primary-400'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                Descrição
                {activeTab === 'description' && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-600 dark:bg-primary-400" />
                )}
              </button>
              <button
                onClick={() => setActiveTab('specs')}
                className={`pb-4 px-2 font-semibold transition-colors relative ${
                  activeTab === 'specs'
                    ? 'text-primary-600 dark:text-primary-400'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                Especificações
                {activeTab === 'specs' && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-600 dark:bg-primary-400" />
                )}
              </button>
              <button
                onClick={() => setActiveTab('reviews')}
                className={`pb-4 px-2 font-semibold transition-colors relative ${
                  activeTab === 'reviews'
                    ? 'text-primary-600 dark:text-primary-400'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                Avaliações
                {activeTab === 'reviews' && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-600 dark:bg-primary-400" />
                )}
              </button>
            </div>
          </div>

          <div className="py-8">
            {activeTab === 'description' && (
              <div className="prose dark:prose-invert max-w-none">
                {currentProduct.descricao ? (
                  <div 
                    className="text-gray-700 dark:text-gray-300 leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: currentProduct.descricao }}
                  />
                ) : (
                  <div className="text-gray-700 dark:text-gray-300 leading-relaxed">
                    <h3 className="text-xl font-semibold mb-4">Sobre este produto</h3>
                    <p className="mb-4">
                      {currentProduct.nome} é um produto de alta qualidade, desenvolvido para atender às suas necessidades com excelência.
                    </p>
                    <p>
                      Com acabamento premium e atenção aos detalhes, este produto oferece durabilidade e desempenho superior.
                    </p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'specs' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600 dark:text-gray-400">SKU</span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {currentProduct.sku || currentProduct.codigosku || 'N/A'}
                    </span>
                  </div>
                </div>

                {currentProduct.marca && (
                  <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-gray-600 dark:text-gray-400">Marca</span>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {currentProduct.marca}
                      </span>
                    </div>
                  </div>
                )}

                {currentProduct.peso && (
                  <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-gray-600 dark:text-gray-400">Peso</span>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {currentProduct.peso} kg
                      </span>
                    </div>
                  </div>
                )}

                {currentProduct.altura && currentProduct.largura && currentProduct.profundidade && (
                  <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-gray-600 dark:text-gray-400">Dimensões</span>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {currentProduct.altura}x{currentProduct.largura}x{currentProduct.profundidade} cm
                      </span>
                    </div>
                  </div>
                )}

                <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600 dark:text-gray-400">Estoque</span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {stock} unidades
                    </span>
                  </div>
                </div>

                {currentProduct.ean && (
                  <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-gray-600 dark:text-gray-400">EAN</span>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {currentProduct.ean}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="text-center py-12">
                <StarIcon className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  Ainda não há avaliações
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Seja o primeiro a avaliar este produto!
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ProductDetailsPage;
