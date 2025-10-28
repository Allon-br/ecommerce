import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ClockIcon, BoltIcon, FireIcon } from '@heroicons/react/24/solid';

/**
 * Banner de Ofertas com Countdown Timer
 * Cria senso de urgência inspirado no iFood
 */
const OffersBanner = () => {
  const [timeLeft, setTimeLeft] = useState({
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  // Definir fim da oferta (exemplo: meia-noite de hoje)
  const getEndOfDay = () => {
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    return end;
  };

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = getEndOfDay() - new Date();
      
      if (difference > 0) {
        setTimeLeft({
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        });
      }
    };

    // Calcular imediatamente
    calculateTimeLeft();

    // Atualizar a cada segundo
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, []);

  const offers = [
    {
      id: 1,
      title: "Frete Grátis",
      description: "Em pedidos acima de R$ 99",
      icon: BoltIcon,
      color: "from-blue-500 to-blue-600",
      textColor: "text-blue-600",
      bgColor: "bg-blue-50 dark:bg-blue-900/20"
    },
    {
      id: 2,
      title: "50% OFF",
      description: "Em produtos selecionados",
      icon: FireIcon,
      color: "from-red-500 to-red-600",
      textColor: "text-red-600",
      bgColor: "bg-red-50 dark:bg-red-900/20"
    },
    {
      id: 3,
      title: "Ofertas Relâmpago",
      description: "Termina em",
      icon: ClockIcon,
      color: "from-orange-500 to-orange-600",
      textColor: "text-orange-600",
      bgColor: "bg-orange-50 dark:bg-orange-900/20",
      showCountdown: true
    }
  ];

  const formatTime = (num) => String(num).padStart(2, '0');

  return (
    <section className="py-6 bg-white dark:bg-gray-800 border-y border-gray-200 dark:border-gray-700">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {offers.map((offer, index) => (
            <motion.div
              key={offer.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <Link
                to="/catalog?ofertas=true"
                className={`block ${offer.bgColor} rounded-xl p-6 hover:shadow-lg transition-all duration-200 group h-full`}
              >
                <div className="flex items-center gap-4">
                  {/* Icon */}
                  <div className={`flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br ${offer.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <offer.icon className="w-6 h-6 text-white" />
                  </div>

                  {/* Content */}
                  <div className="flex-1">
                    <h3 className={`font-bold text-lg ${offer.textColor} dark:text-${offer.color.split('-')[1]}-400 mb-1`}>
                      {offer.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {offer.description}
                    </p>

                    {/* Countdown Timer */}
                    {offer.showCountdown && (
                      <div className="flex gap-2 mt-3">
                        <div className="bg-white dark:bg-gray-700 rounded-lg px-2 py-1 min-w-[40px] text-center shadow-sm">
                          <div className={`text-lg font-bold ${offer.textColor}`}>
                            {formatTime(timeLeft.hours)}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">hrs</div>
                        </div>
                        <div className="bg-white dark:bg-gray-700 rounded-lg px-2 py-1 min-w-[40px] text-center shadow-sm">
                          <div className={`text-lg font-bold ${offer.textColor}`}>
                            {formatTime(timeLeft.minutes)}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">min</div>
                        </div>
                        <div className="bg-white dark:bg-gray-700 rounded-lg px-2 py-1 min-w-[40px] text-center shadow-sm">
                          <div className={`text-lg font-bold ${offer.textColor}`}>
                            {formatTime(timeLeft.seconds)}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">seg</div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Arrow */}
                  <div>
                    <svg
                      className={`w-5 h-5 ${offer.textColor} group-hover:translate-x-1 transition-transform`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default OffersBanner;
