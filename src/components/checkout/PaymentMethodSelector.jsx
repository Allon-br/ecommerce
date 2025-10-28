import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CreditCardIcon, 
  BanknotesIcon, 
  DevicePhoneMobileIcon,
  QrCodeIcon,
  CheckCircleIcon 
} from '@heroicons/react/24/outline';
import { CheckCircleIcon as CheckCircleSolidIcon } from '@heroicons/react/24/solid';

/**
 * PaymentMethodSelector
 * 
 * Seletor de método de pagamento com formulários específicos
 */

const PaymentMethodSelector = ({ selectedMethod, onSelect, totalAmount }) => {
  const [expandedMethod, setExpandedMethod] = useState(null);
  const [cardData, setCardData] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: '',
    installments: 1
  });

  const paymentMethods = [
    {
      id: 'credit_card',
      name: 'Cartão de Crédito',
      icon: CreditCardIcon,
      description: 'Parcele em até 10x sem juros',
      available: true,
      hasForm: true
    },
    {
      id: 'debit_card',
      name: 'Cartão de Débito',
      icon: CreditCardIcon,
      description: 'Aprovação imediata',
      available: true,
      hasForm: true
    },
    {
      id: 'pix',
      name: 'PIX',
      icon: QrCodeIcon,
      description: 'Aprovação em segundos',
      discount: 5,
      available: true,
      hasForm: false
    },
    {
      id: 'boleto',
      name: 'Boleto Bancário',
      icon: BanknotesIcon,
      description: 'Vencimento em 3 dias úteis',
      available: true,
      hasForm: false
    }
  ];

  /**
   * Formatar número do cartão
   */
  const formatCardNumber = (value) => {
    const cleaned = value.replace(/\D/g, '');
    const chunks = cleaned.match(/.{1,4}/g);
    return chunks ? chunks.join(' ').substr(0, 19) : cleaned;
  };

  /**
   * Formatar data de validade
   */
  const formatExpiry = (value) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.length >= 2) {
      return `${cleaned.substr(0, 2)}/${cleaned.substr(2, 2)}`;
    }
    return cleaned;
  };

  /**
   * Calcular parcelas disponíveis
   */
  const getInstallmentOptions = () => {
    const maxInstallments = 10;
    const options = [];
    
    for (let i = 1; i <= maxInstallments; i++) {
      const installmentValue = totalAmount / i;
      options.push({
        value: i,
        label: i === 1 
          ? `à vista - ${new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalAmount)}`
          : `${i}x de ${new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(installmentValue)} sem juros`
      });
    }
    
    return options;
  };

  /**
   * Selecionar método de pagamento
   */
  const handleSelectMethod = (method) => {
    setExpandedMethod(method.id);
    
    if (!method.hasForm) {
      // Para métodos sem formulário, selecionar diretamente
      onSelect({
        type: method.id,
        name: method.name,
        ...(method.id === 'pix' && { discount: method.discount })
      });
    }
  };

  /**
   * Submeter dados do cartão
   */
  const handleCardSubmit = (e) => {
    e.preventDefault();
    
    // Validações básicas
    if (cardData.number.replace(/\D/g, '').length < 13) {
      return;
    }
    
    onSelect({
      type: expandedMethod,
      name: expandedMethod === 'credit_card' ? 'Cartão de Crédito' : 'Cartão de Débito',
      installments: expandedMethod === 'credit_card' ? cardData.installments : 1,
      cardLastDigits: cardData.number.replace(/\D/g, '').slice(-4)
    });
  };

  /**
   * Renderizar formulário de cartão
   */
  const renderCardForm = () => (
    <motion.form
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      onSubmit={handleCardSubmit}
      className="pt-4 space-y-4"
    >
      {/* Número do cartão */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
          Número do Cartão *
        </label>
        <div className="relative">
          <input
            type="text"
            value={cardData.number}
            onChange={(e) => setCardData({ ...cardData, number: formatCardNumber(e.target.value) })}
            placeholder="0000 0000 0000 0000"
            maxLength={19}
            required
            className="w-full px-4 py-2.5 pl-12 rounded-lg border-2 border-gray-300 dark:border-gray-600 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          />
          <CreditCardIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400" />
        </div>
      </div>

      {/* Nome no cartão */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
          Nome no Cartão *
        </label>
        <input
          type="text"
          value={cardData.name}
          onChange={(e) => setCardData({ ...cardData, name: e.target.value.toUpperCase() })}
          placeholder="NOME COMO ESTÁ NO CARTÃO"
          required
          className="w-full px-4 py-2.5 rounded-lg border-2 border-gray-300 dark:border-gray-600 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all bg-white dark:bg-gray-800 text-gray-900 dark:text-white uppercase"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Validade */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Validade *
          </label>
          <input
            type="text"
            value={cardData.expiry}
            onChange={(e) => setCardData({ ...cardData, expiry: formatExpiry(e.target.value) })}
            placeholder="MM/AA"
            maxLength={5}
            required
            className="w-full px-4 py-2.5 rounded-lg border-2 border-gray-300 dark:border-gray-600 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          />
        </div>

        {/* CVV */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            CVV *
          </label>
          <input
            type="text"
            value={cardData.cvv}
            onChange={(e) => setCardData({ ...cardData, cvv: e.target.value.replace(/\D/g, '').substr(0, 4) })}
            placeholder="123"
            maxLength={4}
            required
            className="w-full px-4 py-2.5 rounded-lg border-2 border-gray-300 dark:border-gray-600 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          />
        </div>
      </div>

      {/* Parcelas (só para crédito) */}
      {expandedMethod === 'credit_card' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Parcelas
          </label>
          <select
            value={cardData.installments}
            onChange={(e) => setCardData({ ...cardData, installments: parseInt(e.target.value) })}
            className="w-full px-4 py-2.5 rounded-lg border-2 border-gray-300 dark:border-gray-600 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          >
            {getInstallmentOptions().map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      )}

      <button
        type="submit"
        className="w-full px-6 py-3 rounded-lg font-semibold bg-primary-500 hover:bg-primary-600 text-white transition-colors shadow-lg shadow-primary-500/30"
      >
        Confirmar Pagamento
      </button>
    </motion.form>
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Forma de pagamento
        </h3>
      </div>

      <div className="space-y-3">
        {paymentMethods.map((method) => {
          const isSelected = selectedMethod?.type === method.id;
          const isExpanded = expandedMethod === method.id;

          return (
            <div key={method.id}>
              <motion.button
                onClick={() => method.available && handleSelectMethod(method)}
                disabled={!method.available}
                whileHover={method.available ? { scale: 1.01 } : {}}
                whileTap={method.available ? { scale: 0.99 } : {}}
                className={`
                  w-full p-4 rounded-lg border-2 transition-all text-left
                  ${isSelected
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 shadow-md'
                    : 'border-gray-300 dark:border-gray-600 hover:border-primary-300 dark:hover:border-primary-700'
                  }
                  ${!method.available ? 'opacity-50 cursor-not-allowed' : ''}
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

                  {/* Ícone do método */}
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center">
                      <method.icon className="w-6 h-6 text-white" />
                    </div>
                  </div>

                  {/* Informações */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="text-base font-semibold text-gray-900 dark:text-white">
                            {method.name}
                          </h4>
                          {method.discount && (
                            <span className="px-2 py-0.5 text-xs font-bold text-green-700 dark:text-green-300 bg-green-100 dark:bg-green-900/30 rounded-full">
                              {method.discount}% OFF
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {method.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.button>

              {/* Formulário expandido (para cartão) */}
              <AnimatePresence>
                {isExpanded && method.hasForm && (
                  <div className="px-4">
                    {renderCardForm()}
                  </div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Informações de segurança */}
      <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
        <div className="flex gap-3">
          <CheckCircleIcon className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-green-900 dark:text-green-100">
            <p className="font-medium mb-1">Pagamento seguro</p>
            <p className="text-green-800 dark:text-green-200">
              Seus dados estão protegidos com criptografia SSL de 256 bits. 
              Não armazenamos informações completas do cartão.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentMethodSelector;
