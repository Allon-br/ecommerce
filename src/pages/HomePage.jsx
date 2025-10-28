import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ShoppingBagIcon, 
  TruckIcon, 
  ShieldCheckIcon, 
  CreditCardIcon, 
  SparklesIcon, 
  TagIcon,
  EnvelopeIcon,
  ChevronLeftIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline';
import ProductCard from '@components/catalog/ProductCard';
import { useState, useEffect, useRef } from 'react';
import useCatalogStore from '@stores/catalogStore';

const HomePage = () => {
  const { products, isLoading, getProducts } = useCatalogStore();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [email, setEmail] = useState('');
  const carouselRef = useRef(null);

  useEffect(() => {
    getProducts();
  }, [getProducts]);

  const featuredProducts = products.slice(0, 4);
  const bestSellers = products.slice(4, 8);
  const newProducts = products.slice(8, 12);

  const categories = [
    { name: 'Eletrônicos', count: 245, image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=300' },
    { name: 'Moda', count: 189, image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=300' },
    { name: 'Casa & Jardim', count: 156, image: 'https://images.unsplash.com/photo-1556912173-46c336c7fd55?w=300' },
    { name: 'Esportes', count: 98, image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=300' },
    { name: 'Livros', count: 234, image: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=300' },
    { name: 'Beleza', count: 167, image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=300' }
  ];

  const benefits = [
    { icon: TruckIcon, title: 'Frete Grátis', description: 'Em compras acima de R$ 199' },
    { icon: ShieldCheckIcon, title: 'Compra Segura', description: 'Seus dados protegidos' },
    { icon: CreditCardIcon, title: 'Parcele em 12x', description: 'Sem juros no cartão' },
    { icon: SparklesIcon, title: 'Produtos Originais', description: 'Garantia de qualidade' }
  ];

  const carouselSlides = [
    {
      title: 'Ofertas Especiais',
      subtitle: 'Até 50% de desconto em produtos selecionados',
      buttonText: 'Ver Ofertas',
      buttonLink: '/catalogo'
    }
  ];

  const handleEmailSubmit = (e) => {
    e.preventDefault();
    console.log('Email cadastrado:', email);
    setEmail('');
    alert('Email cadastrado com sucesso!');
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Hero Carousel */}
      <section className="relative h-[400px] md:h-[500px] overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600)' }}
        >
          <div className="absolute inset-0 bg-black/40" />
        </div>
        <div className="relative h-full container mx-auto px-4 flex items-center justify-center text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }}
            className="text-white max-w-2xl"
          >
            <h1 className="text-4xl md:text-6xl font-bold mb-4">
              {carouselSlides[currentSlide].title}
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-gray-200">
              {carouselSlides[currentSlide].subtitle}
            </p>
            <Link to={carouselSlides[currentSlide].buttonLink}>
              <button className="bg-primary-600 hover:bg-primary-700 text-white font-semibold px-8 py-3 rounded-lg text-lg transition-colors">
                {carouselSlides[currentSlide].buttonText}
              </button>
            </Link>
          </motion.div>
        </div>
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
          {carouselSlides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-2 h-2 rounded-full transition-all ${
                index === currentSlide ? 'bg-white w-8' : 'bg-white/50'
              }`}
            />
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-gray-50 dark:bg-gray-800">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Explore Nossas Categorias
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Descubra uma ampla variedade de produtos organizados por categoria
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 mb-8">
            {categories.map((category, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                className="group cursor-pointer"
              >
                <div className="relative aspect-square rounded-lg overflow-hidden mb-3 shadow-md group-hover:shadow-xl transition-shadow">
                  <img 
                    src={category.image} 
                    alt={category.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white text-center">
                  {category.name}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
                  {category.count} produtos
                </p>
              </motion.div>
            ))}
          </div>
          <div className="text-center">
            <Link to="/catalogo">
              <button className="bg-primary-600 hover:bg-primary-700 text-white font-semibold px-6 py-3 rounded-lg inline-flex items-center gap-2 transition-colors">
                Ver Todas as Categorias
                <ChevronRightIcon className="w-5 h-5" />
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-white dark:bg-gray-900">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Produtos em Destaque
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Os produtos mais populares da nossa loja
              </p>
            </div>
            <Link to="/catalogo">
              <button className="text-primary-600 hover:text-primary-700 font-semibold inline-flex items-center gap-1">
                Ver Todos
                <ChevronRightIcon className="w-5 h-5" />
              </button>
            </Link>
          </div>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {featuredProducts.map(product => (
                <ProductCard key={product.id || product.idproduto} product={product} isHome />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Mega Sale Banner */}
      <section className="py-16 bg-gradient-to-r from-purple-600 via-pink-600 to-red-600">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="text-white">
              <div className="inline-block bg-yellow-400 text-gray-900 text-sm font-bold px-3 py-1 rounded-full mb-4">
                🔥 Oferta Limitada
              </div>
              <h2 className="text-4xl md:text-5xl font-bold mb-4">
                Mega Sale<br />Até 70% OFF
              </h2>
              <p className="text-xl mb-6 text-white/90">
                Aproveite descontos incríveis em milhares de produtos selecionados. Oferta válida por tempo limitado!
              </p>
              <div className="mb-6">
                <p className="text-sm mb-2">Termina em:</p>
                <div className="flex gap-4">
                  {[
                    { value: '02', label: 'Dias' },
                    { value: '14', label: 'Horas' },
                    { value: '28', label: 'Min' },
                    { value: '18', label: 'Seg' }
                  ].map((time, i) => (
                    <div key={i} className="bg-white/20 backdrop-blur-sm rounded-lg p-3 min-w-[60px] text-center">
                      <div className="text-2xl font-bold">{time.value}</div>
                      <div className="text-xs opacity-90">{time.label}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex gap-4">
                <Link to="/catalogo">
                  <button className="bg-white text-gray-900 font-semibold px-6 py-3 rounded-lg hover:bg-gray-100 transition-colors">
                    Ver Ofertas
                  </button>
                </Link>
                <Link to="/catalogo">
                  <button className="border-2 border-white text-white font-semibold px-6 py-3 rounded-lg hover:bg-white/10 transition-colors">
                    Explorar Produtos
                  </button>
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {featuredProducts.slice(0, 4).map((product, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white rounded-lg p-4 shadow-xl"
                >
                  <div className="relative aspect-square rounded-lg overflow-hidden mb-3">
                    <img 
                      src={product.image || 'https://via.placeholder.com/300'} 
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                    {product.discount && (
                      <div className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                        -{product.discount}%
                      </div>
                    )}
                  </div>
                  <h4 className="font-semibold text-gray-900 text-sm mb-1 line-clamp-1">
                    {product.name}
                  </h4>
                  <p className="text-primary-600 font-bold">
                    R$ {product.price?.toFixed(2)}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="py-16 bg-white dark:bg-gray-900">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Mais Vendidos
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Os produtos que nossos clientes mais amam
              </p>
            </div>
            <Link to="/catalogo">
              <button className="text-primary-600 hover:text-primary-700 font-semibold inline-flex items-center gap-1">
                Ver Todos
                <ChevronRightIcon className="w-5 h-5" />
              </button>
            </Link>
          </div>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {bestSellers.map(product => (
                <ProductCard key={product.id || product.idproduto} product={product} isHome />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* New Products */}
      <section className="py-16 bg-gray-50 dark:bg-gray-800">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Novidades
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Últimos lançamentos e produtos recém-chegados
              </p>
            </div>
            <Link to="/catalogo">
              <button className="text-primary-600 hover:text-primary-700 font-semibold inline-flex items-center gap-1">
                Ver Todos
                <ChevronRightIcon className="w-5 h-5" />
              </button>
            </Link>
          </div>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {newProducts.map(product => (
                <ProductCard key={product.id || product.idproduto} product={product} isHome />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-16 bg-gradient-to-br from-primary-600 to-purple-700">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center text-white">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-6">
              <EnvelopeIcon className="w-8 h-8" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Fique por Dentro das Novidades
            </h2>
            <p className="text-xl mb-8 text-white/90">
              Receba ofertas exclusivas, lançamentos e promoções especiais diretamente no seu e-mail
            </p>
            <form onSubmit={handleEmailSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto mb-8">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Digite seu melhor e-mail"
                required
                className="flex-1 px-4 py-3 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-white"
              />
              <button
                type="submit"
                className="bg-white text-primary-600 font-semibold px-6 py-3 rounded-lg hover:bg-gray-100 transition-colors whitespace-nowrap"
              >
                Inscrever-se
              </button>
            </form>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
              <div>
                <TagIcon className="w-6 h-6 mx-auto mb-2 opacity-90" />
                <h3 className="font-semibold mb-1">Ofertas Exclusivas</h3>
                <p className="text-white/80">Você é especial e para assuntos especiais</p>
              </div>
              <div>
                <SparklesIcon className="w-6 h-6 mx-auto mb-2 opacity-90" />
                <h3 className="font-semibold mb-1">Lançamentos</h3>
                <p className="text-white/80">Seja o primeiro a conhecer nossos novos produtos</p>
              </div>
              <div>
                <ShieldCheckIcon className="w-6 h-6 mx-auto mb-2 opacity-90" />
                <h3 className="font-semibold mb-1">Sem Spam</h3>
                <p className="text-white/80">Apenas conteúdo relevante e de qualidade</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
