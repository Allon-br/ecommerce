import { motion } from 'framer-motion';
import { 
  CheckIcon, 
  ShoppingCartIcon, 
  MapPinIcon, 
  CreditCardIcon, 
  DocumentCheckIcon 
} from '@heroicons/react/24/outline';
import useCheckoutStore from '@stores/checkoutStore';

/**
 * CheckoutStepper
 * 
 * Componente de navegação do fluxo de checkout
 * Mostra progresso e permite navegar entre etapas completadas
 */

const CheckoutStepper = ({ className = '' }) => {
  const { currentStep, completedSteps, goToStep } = useCheckoutStore();

  const steps = [
    {
      id: 'cart',
      label: 'Carrinho',
      icon: ShoppingCartIcon,
      description: 'Confirme seus produtos'
    },
    {
      id: 'address',
      label: 'Entrega',
      icon: MapPinIcon,
      description: 'Endereço de entrega'
    },
    {
      id: 'payment',
      label: 'Pagamento',
      icon: CreditCardIcon,
      description: 'Forma de pagamento'
    },
    {
      id: 'review',
      label: 'Revisão',
      icon: DocumentCheckIcon,
      description: 'Confirme seu pedido'
    }
  ];

  const getStepStatus = (stepId) => {
    if (stepId === currentStep) return 'current';
    if (completedSteps.includes(stepId)) return 'completed';
    return 'upcoming';
  };

  return (
    <div className={`w-full ${className}`}>
      {/* Desktop/Tablet - Horizontal */}
      <div className="hidden md:block">
        <nav aria-label="Progress">
          <ol className="flex items-center justify-between">
            {steps.map((step, index) => {
              const status = getStepStatus(step.id);
              const isCompleted = status === 'completed';
              const isCurrent = status === 'current';
              const canNavigate = isCompleted || isCurrent;
              
              return (
                <li key={step.id} className="relative flex-1">
                  {/* Linha conectora */}
                  {index !== steps.length - 1 && (
                    <div className="absolute left-1/2 top-5 w-full h-0.5 -z-10">
                      <div 
                        className={`h-full transition-all duration-500 ${
                          isCompleted ? 'bg-primary-500' : 'bg-gray-300 dark:bg-gray-600'
                        }`}
                      />
                    </div>
                  )}

                  {/* Step */}
                  <button
                    onClick={() => canNavigate && goToStep(step.id)}
                    disabled={!canNavigate}
                    className={`
                      relative flex flex-col items-center group
                      ${canNavigate ? 'cursor-pointer' : 'cursor-not-allowed'}
                    `}
                  >
                    {/* Ícone */}
                    <motion.div
                      whileHover={canNavigate ? { scale: 1.1 } : {}}
                      whileTap={canNavigate ? { scale: 0.95 } : {}}
                      className={`
                        flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-300
                        ${isCurrent 
                          ? 'bg-primary-500 border-primary-500 text-white shadow-lg shadow-primary-500/50' 
                          : isCompleted 
                          ? 'bg-primary-500 border-primary-500 text-white'
                          : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400'
                        }
                        ${canNavigate && !isCurrent ? 'group-hover:border-primary-400 group-hover:text-primary-500' : ''}
                      `}
                    >
                      {isCompleted ? (
                        <CheckIcon className="w-5 h-5" strokeWidth={2.5} />
                      ) : (
                        <step.icon className="w-5 h-5" />
                      )}
                    </motion.div>

                    {/* Label */}
                    <div className="mt-2 text-center">
                      <div className={`
                        text-sm font-medium transition-colors
                        ${isCurrent 
                          ? 'text-primary-600 dark:text-primary-400' 
                          : isCompleted 
                          ? 'text-gray-900 dark:text-white'
                          : 'text-gray-500 dark:text-gray-400'
                        }
                      `}>
                        {step.label}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 hidden lg:block">
                        {step.description}
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      </div>

      {/* Mobile - Vertical Compact */}
      <div className="md:hidden">
        <div className="flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div className="flex items-center gap-3">
            <div className={`
              flex items-center justify-center w-8 h-8 rounded-full
              ${getStepStatus(currentStep) === 'current' 
                ? 'bg-primary-500 text-white' 
                : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
              }
            `}>
              {(() => {
                const CurrentIcon = steps.find(s => s.id === currentStep)?.icon;
                return CurrentIcon && <CurrentIcon className="w-4 h-4" />;
              })()}
            </div>
            <div>
              <div className="text-sm font-semibold text-gray-900 dark:text-white">
                {steps.find(s => s.id === currentStep)?.label}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                Etapa {steps.findIndex(s => s.id === currentStep) + 1} de {steps.length}
              </div>
            </div>
          </div>

          {/* Progress bar mini */}
          <div className="flex gap-1">
            {steps.map((step) => {
              const status = getStepStatus(step.id);
              return (
                <div
                  key={step.id}
                  className={`
                    w-2 h-2 rounded-full transition-all duration-300
                    ${status === 'completed' || status === 'current'
                      ? 'bg-primary-500 scale-110'
                      : 'bg-gray-300 dark:bg-gray-600'
                    }
                  `}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutStepper;
