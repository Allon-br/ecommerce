import { motion } from 'framer-motion';
import { CheckCircleIcon, TruckIcon, ClockIcon } from '@heroicons/react/24/outline';
import { CheckCircleIcon as CheckCircleSolidIcon } from '@heroicons/react/24/solid';
import LoadingSpinner from '@components/ui/LoadingSpinner';

/**
 * ShippingMethodSelector
 * 
 * Seletor de método de envio com opções dinâmicas
 */

const ShippingMethodSelector = ({ 
  options = [], 
  selectedMethod, 
  onSelect, 
  isLoading = false 
}) => {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <LoadingSpinner size="lg" />
        <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">
          Calculando opções de frete...
        </p>
      </div>
    );
  }

  if (!options || options.length === 0) {
    return (
      <div className="text-center py-8">
        <TruckIcon className="w-12 h-12 mx-auto text-gray-400 dark:text-gray-600 mb-3" />
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Nenhuma opção de frete disponível
        </p>
      </div>
    );
  }

  /**
   * Formatar prazo de entrega
   */
  const formatDeliveryDays = (days) => {
    if (days === 0) return 'Hoje';
    if (days === 1) return 'Amanhã';
    return `${days} dias úteis`;
  };

  /**
   * Calcular data estimada de entrega
   */
  const getEstimatedDate = (days) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toLocaleDateString('pt-BR', { 
      day: '2-digit', 
      month: 'long' 
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Escolha o frete
        </h3>
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {options.length} opção{options.length > 1 ? 'ões' : ''} disponível{options.length > 1 ? 'is' : ''}
        </span>
      </div>

      <div className="space-y-3">
        {options.map((option) => {
          const isSelected = selectedMethod?.id === option.id;
          const isFree = option.price === 0;

          return (
            <motion.button
              key={option.id}
              onClick={() => onSelect(option)}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              className={`
                w-full p-4 rounded-lg border-2 transition-all text-left
                ${isSelected
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 shadow-md'
                  : 'border-gray-300 dark:border-gray-600 hover:border-primary-300 dark:hover:border-primary-700'
                }
              `}
            >
              <div className="flex items-start gap-4">
                {/* Checkbox visual */}
                <div className="flex-shrink-0 mt-0.5">
                  {isSelected ? (
                    <CheckCircleSolidIcon className="w-6 h-6 text-primary-500" />
                  ) : (
                    <CheckCircleIcon className="w-6 h-6 text-gray-400 dark:text-gray-600" />
                  )}
                </div>

                {/* Informações do frete */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-base font-semibold text-gray-900 dark:text-white">
                          {option.name}
                        </h4>
                        {isFree && (
                          <span className="px-2 py-0.5 text-xs font-bold text-green-700 dark:text-green-300 bg-green-100 dark:bg-green-900/30 rounded-full">
                            GRÁTIS
                          </span>
                        )}
                      </div>
                      
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        {option.provider} · {option.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-4 text-sm">
                        {/* Prazo */}
                        <div className="flex items-center gap-1.5 text-gray-700 dark:text-gray-300">
                          <ClockIcon className="w-4 h-4" />
                          <span>
                            <span className="font-medium">{formatDeliveryDays(option.deliveryDays)}</span>
                            {option.deliveryDays > 0 && (
                              <span className="text-gray-500 dark:text-gray-400 ml-1">
                                (até {getEstimatedDate(option.deliveryDays)})
                              </span>
                            )}
                          </span>
                        </div>

                        {/* Rastreamento (se disponível) */}
                        {option.trackingAvailable && (
                          <span className="text-xs px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded">
                            Com rastreamento
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Preço */}
                    <div className="text-right flex-shrink-0">
                      <div className={`text-lg font-bold ${
                        isFree 
                          ? 'text-green-600 dark:text-green-400' 
                          : 'text-gray-900 dark:text-white'
                      }`}>
                        {isFree ? 'Grátis' : (
                          new Intl.NumberFormat('pt-BR', {
                            style: 'currency',
                            currency: 'BRL'
                          }).format(option.price)
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Informações adicionais */}
      <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
        <div className="flex gap-3">
          <TruckIcon className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-900 dark:text-blue-100">
            <p className="font-medium mb-1">Sobre a entrega</p>
            <ul className="space-y-1 text-blue-800 dark:text-blue-200">
              <li>• O prazo começa a contar após a confirmação do pagamento</li>
              <li>• Entregas em dias úteis, das 8h às 18h</li>
              <li>• Você receberá atualizações por e-mail e SMS</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShippingMethodSelector;
