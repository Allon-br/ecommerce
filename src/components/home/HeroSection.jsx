import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeftIcon, ChevronRightIcon, MagnifyingGlassIcon, TruckIcon, TagIcon, SparklesIcon } from '@heroicons/react/24/outline';
import { motion, AnimatePresence } from 'framer-motion';

const HeroSection = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  // Dados dos slides do hero
  const slides = [
    {
      id: 1,
      title: "Ofertas Especiais",
      subtitle: "Até 50% de desconto em produtos selecionados",
      image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
      buttonText: "Ver Ofertas",
      buttonLink: "/ofertas"
    },
    {
      id: 2,
      title: "Novos Produtos",
      subtitle: "Descubra as últimas tendências",
      image: "https://images.unsplash.com/photo-1472851294608-062f824d29cc?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
      buttonText: "Explorar",
      buttonLink: "/novidades"
    },
    {
      id: 3,
      title: "Entrega Grátis",
      subtitle: "Em compras acima de R$ 99",
      image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2340&q=80",
      buttonText: "Comprar Agora",
      buttonLink: "/produtos"
    }
  ];

  // Auto-play do carousel
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [slides.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/catalog?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const quickLinks = [
    { icon: TruckIcon, text: 'Frete Grátis', subtext: 'Acima de R$ 99' },
    { icon: TagIcon, text: 'Ofertas', subtext: 'Até 50% OFF' },
    { icon: SparklesIcon, text: 'Novidades', subtext: 'Recém chegados' }
  ];

  return (
    <section className="relative h-[600px] md:h-[650px] overflow-hidden bg-gray-900">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="absolute inset-0"
        >
          {/* Background Image */}
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${slides[currentSlide].image})` }}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/70" />
          </div>

          {/* Content */}
          <div className="relative z-10 flex flex-col items-center justify-center h-full container mx-auto px-4">
            <div className="text-center text-white max-w-4xl w-full">
              <motion.h1
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.6 }}
                className="text-4xl md:text-6xl font-bold mb-4"
              >
                {slides[currentSlide].title}
              </motion.h1>
              
              <motion.p
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="text-lg md:text-2xl mb-8 text-gray-200"
              >
                {slides[currentSlide].subtitle}
              </motion.p>
              
              {/* Search Bar Integrada */}
              <motion.div
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.6, duration: 0.6 }}
                className="max-w-2xl mx-auto mb-8"
              >
                <form onSubmit={handleSearch} className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="O que você está procurando hoje?"
                    className="w-full px-6 py-4 pr-14 rounded-full text-gray-900 text-lg placeholder-gray-500 focus:outline-none focus:ring-4 focus:ring-primary-500/50 shadow-2xl"
                    aria-label="Buscar produtos"
                  />
                  <button
                    type="submit"
                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-primary-600 hover:bg-primary-700 text-white p-3 rounded-full transition-colors duration-200"
                    aria-label="Buscar"
                  >
                    <MagnifyingGlassIcon className="w-6 h-6" />
                  </button>
                </form>
              </motion.div>

              {/* Quick Links */}
              <motion.div
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.8, duration: 0.6 }}
                className="flex flex-wrap justify-center gap-4 max-w-3xl mx-auto"
              >
                {quickLinks.map((link, index) => (
                  <button
                    key={index}
                    onClick={() => navigate('/catalog')}
                    className="flex items-center gap-3 bg-white/10 hover:bg-white/20 backdrop-blur-md px-6 py-3 rounded-full transition-all duration-200 group"
                  >
                    <link.icon className="w-5 h-5 text-primary-300 group-hover:text-primary-200" />
                    <div className="text-left">
                      <div className="text-sm font-semibold">{link.text}</div>
                      <div className="text-xs text-gray-300">{link.subtext}</div>
                    </div>
                  </button>
                ))}
              </motion.div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation Arrows */}
      <button
        onClick={prevSlide}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white p-3 rounded-full transition-all duration-200 hover:scale-110"
        aria-label="Slide anterior"
      >
        <ChevronLeftIcon className="w-6 h-6" />
      </button>
      
      <button
        onClick={nextSlide}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white p-3 rounded-full transition-all duration-200 hover:scale-110"
        aria-label="Próximo slide"
      >
        <ChevronRightIcon className="w-6 h-6" />
      </button>

      {/* Dots Indicator */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex space-x-2" role="tablist" aria-label="Slides">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`w-3 h-3 rounded-full transition-all duration-200 ${
              index === currentSlide
                ? 'bg-white scale-110'
                : 'bg-white/50 hover:bg-white/70'
            }`}
            role="tab"
            aria-label={`Slide ${index + 1}`}
            aria-selected={index === currentSlide}
          />
        ))}
      </div>
    </section>
  );
};

export default HeroSection;
