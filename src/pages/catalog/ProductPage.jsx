import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import {
  ShoppingCartIcon,
  HeartIcon,
  StarIcon,
  ArrowLeftIcon,
  ShareIcon,
  TruckIcon,
  ShieldCheckIcon,
  MinusIcon,
  PlusIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon, StarIcon as StarSolidIcon } from '@heroicons/react/24/solid';
import LoadingSpinner from '@components/ui/LoadingSpinner';
import ProductImage from '@components/ui/ProductImage';
import VariationSelector from '@components/catalog/VariationSelector';
import ProductCard from '@components/catalog/ProductCard';
import useCartStore from '@stores/cartStore';
import useCatalogStore from '@stores/catalogStore';

const ProductPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCartStore();
  const { products, getProductById } = useCatalogStore();
  
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVariation, setSelectedVariation] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      const productData = getProductById(id);
      setProduct(productData);
      
      if (productData?.hasVariations && productData.variations?.length > 0) {
        setSelectedVariation(productData.variations[0]);
      }

      // Produtos relacionados da mesma categoria
      if (productData?.categoria) {
        const related = products.filter(p => 
          p.categoria === productData.categoria && p.id !== productData.id
        ).slice(0, 4);
        setRelatedProducts(related);
      }
    } catch (error) {
      console.error('Erro ao carregar produto:', error);
      toast.error('Erro ao carregar produto');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    const itemToAdd = {
      id: selectedVariation?.id || product.id,
      idproduto: product.idproduto,
      name: product.nome,
      price: selectedVariation?.preco || product.preco,
      image: product.imagem,
      quantity: quantity,
      variation: selectedVariation ? {
        id: selectedVariation.id,
        attributes: selectedVariation.attributes
      } : null
    };
    
    addItem(itemToAdd);
    toast.success('Produto adicionado ao carrinho!');
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price || 0);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Produto não encontrado
          </h2>
          <Link to="/catalogo">
            <button className="bg-primary-600 hover:bg-primary-700 text-white font-semibold px-6 py-3 rounded-lg transition-colors">
              Voltar ao Catálogo
            </button>
          </Link>
        </div>
      </div>
    );
  }

  const currentPrice = selectedVariation?.preco || product.preco;
  const originalPrice = selectedVariation?.precoOriginal || product.precoOriginal;
  const stock = selectedVariation?.stock || product.quantidade || 0;
  const discount = originalPrice && currentPrice < originalPrice 
    ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
    : null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            <ArrowLeftIcon className="w-5 h-5" />
            Voltar
          </button>
        </nav>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 mb-12">
          {/* Galeria de Imagens */}
          <div className="space-y-4">
            <div className="relative bg-white dark:bg-gray-800 rounded-xl overflow-hidden aspect-square">
              <ProductImage
                product={selectedVariation || product}
                size="full"
                enableZoom
                className="w-full h-full"
              />
              {discount && (
                <div className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded-full font-bold text-sm">
                  -{discount}%
                </div>
              )}
            </div>
          </div>

          {/* Informações do Produto */}
          <div className="space-y-6">
            {/* Título e Marca */}
            <div>
              {product.nomemarca && (
                <p className="text-primary-600 dark:text-primary-400 font-medium mb-2">
                  {product.nomemarca}
                </p>
              )}
              <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                {product.nome}
              </h1>

              {/* Rating */}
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
                <span className="text-gray-600 dark:text-gray-400">
                  (4.0 • 128 avaliações)
                </span>
              </div>
            </div>

            {/* Preço */}
            <div className="border-t border-b border-gray-200 dark:border-gray-700 py-4">
              <div className="flex items-baseline gap-3">
                <span className="text-4xl font-bold text-gray-900 dark:text-white">
                  {formatPrice(currentPrice)}
                </span>
                {originalPrice && currentPrice < originalPrice && (
                  <span className="text-xl text-gray-500 dark:text-gray-400 line-through">
                    {formatPrice(originalPrice)}
                  </span>
                )}
              </div>
              {discount && (
                <p className="text-green-600 dark:text-green-400 font-medium mt-1">
                  Economize {formatPrice(originalPrice - currentPrice)} ({discount}% OFF)
                </p>
              )}
            </div>

            {/* Seletor de Variações */}
            {product.hasVariations && product.variationTypes && (
              <div className="border-b border-gray-200 dark:border-gray-700 pb-6">
                <VariationSelector
                  product={product}
                  selectedVariation={selectedVariation}
                  onVariationChange={setSelectedVariation}
                  showStock
                  showPrice={false}
                />
              </div>
            )}

            {/* Estoque */}
            <div className="flex items-center gap-2">
              {stock > 0 ? (
                <>
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-gray-700 dark:text-gray-300">
                    {stock <= 5 ? `Apenas ${stock} unidades em estoque` : 'Em estoque'}
                  </span>
                </>
              ) : (
                <>
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <span className="text-gray-700 dark:text-gray-300">Fora de estoque</span>
                </>
              )}
            </div>

            {/* Quantidade */}
            {stock > 0 && (
              <div className="flex items-center gap-4">
                <span className="text-gray-700 dark:text-gray-300 font-medium">
                  Quantidade:
                </span>
                <div className="flex items-center gap-3 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
                  >
                    <MinusIcon className="w-4 h-4" />
                  </button>
                  <span className="min-w-[40px] text-center font-semibold">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(Math.min(stock, quantity + 1))}
                    className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
                  >
                    <PlusIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Botões de Ação */}
            <div className="flex gap-3">
              <Button
                variant="primary"
                size="lg"
                onClick={handleAddToCart}
                disabled={stock === 0}
                className="flex-1"
              >
                <ShoppingCartIcon className="w-5 h-5 mr-2" />
                {stock > 0 ? 'Adicionar ao Carrinho' : 'Esgotado'}
              </Button>
              <button
                onClick={() => setIsFavorite(!isFavorite)}
                className="p-4 border-2 border-gray-300 dark:border-gray-600 rounded-lg hover:border-primary-500 dark:hover:border-primary-400 transition-colors"
              >
                {isFavorite ? (
                  <HeartSolidIcon className="w-6 h-6 text-red-500" />
                ) : (
                  <HeartIcon className="w-6 h-6" />
                )}
              </button>
            </div>

            {/* Benefícios */}
            <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4 space-y-3">
              <div className="flex items-center gap-3">
                <TruckIcon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    Frete Grátis
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Para compras acima de R$ 199
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheckIcon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    Compra Protegida
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Garantia de 30 dias
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Descrição e Detalhes */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 lg:p-8 mb-12">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Descrição do Produto
          </h2>
          <div className="prose dark:prose-invert max-w-none">
            <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line">
              {product.descricao || `${product.nome} - Produto de alta qualidade com excelente custo-benefício. Perfeito para quem busca qualidade e durabilidade.`}
            </p>
          </div>
        </div>

        {/* Produtos Relacionados */}
        {relatedProducts.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              Produtos Relacionados
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {relatedProducts.map((relatedProduct) => (
                <ProductCard
                  key={relatedProduct.id || relatedProduct.idproduto}
                  product={relatedProduct}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductPage;
