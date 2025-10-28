import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ClockIcon } from '@heroicons/react/24/outline';
import { useState, useEffect } from 'react';

const PromoBanner = () => {
  const [timeLeft, setTimeLeft] = useState({
    days: 2,
    hours: 14,
    minutes: 32,
    seconds: 45
  });

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else if (prev.days > 0) {
          return { ...prev, days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 };
        }
        return prev;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <section className="py-16 bg-gradient-to-r from-purple-600 via-pink-600 to-red-600">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-8 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-white"
          >
            <div className="mb-4">
              <span className="inline-block bg-white/20 backdrop-blur-sm text-white text-sm font-semibold px-3 py-1 rounded-full mb-4">
                🔥 Oferta Limitada
              </span>
            </div>
            
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              Mega Sale
              <span className="block text-yellow-300">Até 70% OFF</span>
            </h2>
            
            <p className="text-lg md:text-xl text-white/90 mb-6 max-w-md">
              Aproveite descontos incríveis em milhares de produtos selecionados. Oferta válida por tempo limitado!
            </p>
            
            {/* Countdown Timer */}
            <div className="mb-8">
              <div className="flex items-center mb-4">
                <ClockIcon className="w-5 h-5 mr-2" />
                <span className="text-sm font-semibold">Termina em:</span>
              </div>
              
              <div className="flex space-x-4">
                {[
                  { label: 'Dias', value: timeLeft.days },
                  { label: 'Horas', value: timeLeft.hours },
                  { label: 'Min', value: timeLeft.minutes },
                  { label: 'Seg', value: timeLeft.seconds }
                ].map((item, index) => (
                  <div key={index} className="text-center">
                    <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 min-w-[60px]">
                      <div className="text-2xl font-bold">
                        {item.value.toString().padStart(2, '0')}
                      </div>
                    </div>
                    <div className="text-xs mt-1 text-white/80">
                      {item.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/ofertas"
                className="bg-white text-purple-600 hover:bg-gray-100 px-8 py-3 rounded-lg font-semibold text-center transition-colors duration-200 shadow-lg hover:shadow-xl"
              >
                Ver Ofertas
              </Link>
              
              <Link
                to="/produtos"
                className="border-2 border-white text-white hover:bg-white hover:text-purple-600 px-8 py-3 rounded-lg font-semibold text-center transition-all duration-200"
              >
                Explorar Produtos
              </Link>
            </div>
          </motion.div>
          
          {/* Right Content - Featured Products */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="grid grid-cols-2 gap-4"
          >
            {[
              {
                id: 1,
                name: "Smartphone Pro",
                image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&q=80",
                originalPrice: 2999.99,
                salePrice: 1799.99,
                discount: 40
              },
              {
                id: 2,
                name: "Headphones Premium",
                image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&q=80",
                originalPrice: 599.99,
                salePrice: 299.99,
                discount: 50
              },
              {
                id: 3,
                name: "Smart Watch",
                image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&q=80",
                originalPrice: 1299.99,
                salePrice: 649.99,
                discount: 50
              },
              {
                id: 4,
                name: "Tablet Ultra",
                image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&q=80",
                originalPrice: 2499.99,
                salePrice: 1499.99,
                discount: 40
              }
            ].map((product) => (
              <motion.div
                key={product.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-white/10 backdrop-blur-sm rounded-lg p-4 hover:bg-white/20 transition-all duration-200"
              >
                <div className="relative mb-3">
                  <div className="w-full h-32 overflow-hidden rounded-lg">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                    -{product.discount}%
                  </div>
                </div>
                
                <h3 className="text-white font-semibold text-sm mb-2 line-clamp-1">
                  {product.name}
                </h3>
                
                <div className="space-y-1">
                  <div className="text-yellow-300 font-bold text-lg">
                    R$ {product.salePrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </div>
                  <div className="text-white/60 text-sm line-through">
                    R$ {product.originalPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default PromoBanner;
