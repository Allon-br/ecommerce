import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  TrashIcon
} from '@heroicons/react/24/outline';

// Components
import CheckoutStepper from '@components/checkout/CheckoutStepper';
import AddressForm from '@components/checkout/AddressForm';
import ShippingMethodSelector from '@components/checkout/ShippingMethodSelector';
import PaymentMethodSelector from '@components/checkout/PaymentMethodSelector';
import OrderSummary from '@components/checkout/OrderSummary';
import LoadingSpinner from '@components/ui/LoadingSpinner';

// Stores
import useCartStore from '@stores/cartStore';
import useCheckoutStore from '@stores/checkoutStore';
import useAuthStore from '@stores/authStore';

// Services
import {
  validateCart,
  calculateShipping,
  createOrder,
  saveOrderLocally,
  clearCheckoutData
} from '@/services/checkoutService';

/**
 * CheckoutPage - Página completa de checkout
 */
const CheckoutPage = () => {
  const navigate = useNavigate();
  
  const { items: cartItems, clearCart, updateItem, removeItem } = useCartStore();
  const {
    currentStep,
    shippingAddress,
    shippingMethod,
    paymentMethod,
    customerData,
    cartValidated,
    addressValidated,
    paymentValidated,
    goToNextStep,
    goToPreviousStep,
    setCartValidated,
    setShippingAddress,
    setShippingMethod,
    setPaymentMethod,
    setCustomerData,
    setIsValidating,
    setIsCalculatingShipping,
    setIsProcessingOrder,
    resetCheckout,
    canProceed
  } = useCheckoutStore();
  
  const { user } = useAuthStore();

  const [shippingOptions, setShippingOptions] = useState([]);
  const [validationIssues, setValidationIssues] = useState([]);

  useEffect(() => {
    if (cartItems.length === 0) {
      toast.error('Seu carrinho está vazio');
      navigate('/cart');
      return;
    }
    handleValidateCart();
  }, []);

  useEffect(() => {
    if (shippingAddress && shippingAddress.cep) {
      handleCalculateShipping();
    }
  }, [shippingAddress]);

  const handleValidateCart = async () => {
    setIsValidating(true);
    try {
      const result = await validateCart(cartItems);
      if (result.success) {
        if (result.data.isValid) {
          setCartValidated(true);
          setValidationIssues([]);
          if (result.data.hasChanges) {
            toast('Alguns produtos foram atualizados', { icon: 'ℹ️' });
            result.data.results.forEach(item => {
              if (item.stockChanged || item.priceChanged) {
                updateItem(item.itemId, {
                  stock: item.currentStock,
                  price: item.currentPrice
                });
              }
            });
          }
        } else {
          setCartValidated(false);
          setValidationIssues(result.data.results.filter(r => !r.isValid));
          toast.error('Alguns itens não estão disponíveis');
        }
      }
    } catch (error) {
      console.error('Erro ao validar carrinho:', error);
      toast.error('Erro ao validar carrinho');
    } finally {
      setIsValidating(false);
    }
  };

  const handleCalculateShipping = async () => {
    if (!shippingAddress?.cep) return;
    setIsCalculatingShipping(true);
    try {
      const result = await calculateShipping(shippingAddress.cep, cartItems);
      if (result.success) {
        setShippingOptions(result.data.options);
        if (shippingMethod) {
          const stillAvailable = result.data.options.find(opt => opt.id === shippingMethod.id);
          if (!stillAvailable) setShippingMethod(null);
        }
      } else {
        toast.error('Erro ao calcular frete');
      }
    } catch (error) {
      console.error('Erro ao calcular frete:', error);
      toast.error('Erro ao calcular frete');
    } finally {
      setIsCalculatingShipping(false);
    }
  };

  const handleAddressSubmit = (addressData) => {
    setShippingAddress(addressData);
    toast.success('Endereço confirmado!');
  };

  const handleShippingMethodSelect = (method) => {
    setShippingMethod(method);
    toast.success(`Frete selecionado: ${method.name}`);
  };

  const handlePaymentMethodSelect = (method) => {
    setPaymentMethod(method);
    toast.success(`Pagamento via ${method.name} confirmado`);
  };

  const handleFinishOrder = async () => {
    setIsProcessingOrder(true);
    try {
      const customerInfo = {
        name: user?.name || customerData?.name || 'Cliente',
        email: user?.email || customerData?.email || '',
        phone: customerData?.phone || '',
        document: customerData?.document || ''
      };
      setCustomerData(customerInfo);

      const orderData = {
        cartItems,
        shippingAddress,
        shippingMethod,
        paymentMethod,
        customerData: customerInfo
      };

      const result = await createOrder(orderData);
      if (result.success) {
        saveOrderLocally(result.data);
        clearCart();
        clearCheckoutData();
        toast.success('Pedido realizado com sucesso!');
        navigate(`/orders/${result.data.orderId}`);
        resetCheckout();
      } else {
        toast.error(result.error || 'Erro ao processar pedido');
      }
    } catch (error) {
      console.error('Erro ao finalizar pedido:', error);
      toast.error('Erro ao processar pedido');
    } finally {
      setIsProcessingOrder(false);
    }
  };

  const handleNext = () => {
    if (!canProceed()) {
      toast.error('Complete as informações antes de continuar');
      return;
    }
    goToNextStep();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    goToPreviousStep();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingCost = shippingMethod?.price || 0;
  const discount = paymentMethod?.discount ? (subtotal * paymentMethod.discount / 100) : 0;
  const total = subtotal + shippingCost - discount;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <button
            onClick={() => navigate('/cart')}
            className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors mb-4"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            Voltar ao carrinho
          </button>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Finalizar Compra
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Complete as informações para finalizar seu pedido
          </p>
        </div>

        <CheckoutStepper className="mb-8" />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              {currentStep === 'cart' && (
                <StepCart
                  items={cartItems}
                  isValidating={useCheckoutStore.getState().isValidating}
                  validationIssues={validationIssues}
                  onValidate={handleValidateCart}
                  onRemoveItem={removeItem}
                  onNext={handleNext}
                  canProceed={cartValidated}
                />
              )}

              {currentStep === 'address' && (
                <StepAddress
                  initialAddress={shippingAddress}
                  shippingOptions={shippingOptions}
                  selectedShipping={shippingMethod}
                  isCalculating={useCheckoutStore.getState().isCalculatingShipping}
                  onAddressSubmit={handleAddressSubmit}
                  onShippingSelect={handleShippingMethodSelect}
                  onBack={handleBack}
                  onNext={handleNext}
                  canProceed={addressValidated && shippingMethod !== null}
                />
              )}

              {currentStep === 'payment' && (
                <StepPayment
                  selectedPayment={paymentMethod}
                  totalAmount={total}
                  onPaymentSelect={handlePaymentMethodSelect}
                  onBack={handleBack}
                  onNext={handleNext}
                  canProceed={paymentValidated}
                />
              )}

              {currentStep === 'review' && (
                <StepReview
                  items={cartItems}
                  shippingAddress={shippingAddress}
                  shippingMethod={shippingMethod}
                  paymentMethod={paymentMethod}
                  subtotal={subtotal}
                  shippingCost={shippingCost}
                  discount={discount}
                  total={total}
                  isProcessing={useCheckoutStore.getState().isProcessingOrder}
                  onBack={handleBack}
                  onFinish={handleFinishOrder}
                />
              )}
            </AnimatePresence>
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-8">
              <OrderSummary
                items={cartItems}
                shippingCost={shippingCost}
                discount={discount}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Step Components (inline para simplicidade)

const StepCart = ({ items, isValidating, validationIssues, onValidate, onRemoveItem, onNext, canProceed }) => (
  <motion.div
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: 20 }}
    className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6"
  >
    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Confirme seu carrinho</h2>
    
    {validationIssues.length > 0 && (
      <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
        <div className="flex gap-3">
          <ExclamationTriangleIcon className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-red-900 dark:text-red-100 mb-2">Problemas encontrados:</h3>
            <ul className="text-sm text-red-800 dark:text-red-200 space-y-1">
              {validationIssues.map((issue, i) => (
                <li key={i}>• {issue.message}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    )}

    <div className="space-y-4 mb-6">
      {items.map((item) => (
        <div key={item.id} className="flex gap-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
          <img src={item.image} alt={item.name} className="w-20 h-20 object-cover rounded-lg" />
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 dark:text-white">{item.name}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">Qtd: {item.quantity}</p>
            <p className="text-lg font-bold text-primary-600 dark:text-primary-400 mt-2">
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.price * item.quantity)}
            </p>
          </div>
          <button
            onClick={() => onRemoveItem(item.id)}
            className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
          >
            <TrashIcon className="w-5 h-5" />
          </button>
        </div>
      ))}
    </div>

    <div className="flex gap-3">
      <button
        onClick={onValidate}
        disabled={isValidating}
        className="flex-1 px-6 py-3 rounded-lg font-semibold border-2 border-primary-500 text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors disabled:opacity-50"
      >
        {isValidating ? 'Validando...' : 'Revalidar Carrinho'}
      </button>
      <button
        onClick={onNext}
        disabled={!canProceed}
        className="flex-1 px-6 py-3 rounded-lg font-semibold bg-primary-500 hover:bg-primary-600 text-white transition-colors shadow-lg shadow-primary-500/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        Continuar
        <ArrowRightIcon className="w-5 h-5" />
      </button>
    </div>
  </motion.div>
);

const StepAddress = ({ initialAddress, shippingOptions, selectedShipping, isCalculating, onAddressSubmit, onShippingSelect, onBack, onNext, canProceed }) => (
  <motion.div
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: 20 }}
    className="space-y-6"
  >
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Endereço de entrega</h2>
      <AddressForm
        initialData={initialAddress}
        onSubmit={onAddressSubmit}
      />
    </div>

    {shippingOptions.length > 0 && (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
        <ShippingMethodSelector
          options={shippingOptions}
          selectedMethod={selectedShipping}
          onSelect={onShippingSelect}
          isLoading={isCalculating}
        />
      </div>
    )}

    <div className="flex gap-3">
      <button
        onClick={onBack}
        className="flex-1 px-6 py-3 rounded-lg font-semibold border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
      >
        <ArrowLeftIcon className="w-5 h-5" />
        Voltar
      </button>
      <button
        onClick={onNext}
        disabled={!canProceed}
        className="flex-1 px-6 py-3 rounded-lg font-semibold bg-primary-500 hover:bg-primary-600 text-white transition-colors shadow-lg shadow-primary-500/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        Continuar
        <ArrowRightIcon className="w-5 h-5" />
      </button>
    </div>
  </motion.div>
);

const StepPayment = ({ selectedPayment, totalAmount, onPaymentSelect, onBack, onNext, canProceed }) => (
  <motion.div
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: 20 }}
    className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6"
  >
    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Forma de pagamento</h2>
    
    <PaymentMethodSelector
      selectedMethod={selectedPayment}
      onSelect={onPaymentSelect}
      totalAmount={totalAmount}
    />

    <div className="flex gap-3 mt-6">
      <button
        onClick={onBack}
        className="flex-1 px-6 py-3 rounded-lg font-semibold border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
      >
        <ArrowLeftIcon className="w-5 h-5" />
        Voltar
      </button>
      <button
        onClick={onNext}
        disabled={!canProceed}
        className="flex-1 px-6 py-3 rounded-lg font-semibold bg-primary-500 hover:bg-primary-600 text-white transition-colors shadow-lg shadow-primary-500/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        Continuar
        <ArrowRightIcon className="w-5 h-5" />
      </button>
    </div>
  </motion.div>
);

const StepReview = ({ items, shippingAddress, shippingMethod, paymentMethod, subtotal, shippingCost, discount, total, isProcessing, onBack, onFinish }) => (
  <motion.div
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: 20 }}
    className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6"
  >
    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Revise seu pedido</h2>
    
    <div className="space-y-6">
      {/* Endereço */}
      <div>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Endereço de entrega</h3>
        <div className="text-sm text-gray-600 dark:text-gray-400">
          <p>{shippingAddress.street}, {shippingAddress.number}</p>
          {shippingAddress.complement && <p>{shippingAddress.complement}</p>}
          <p>{shippingAddress.neighborhood}, {shippingAddress.city} - {shippingAddress.state}</p>
          <p>CEP: {shippingAddress.cep}</p>
        </div>
      </div>

      {/* Frete */}
      <div>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Frete</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {shippingMethod.name} - {shippingMethod.deliveryDays} dias úteis
          {shippingMethod.price === 0 ? ' (Grátis)' : ` - ${new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(shippingMethod.price)}`}
        </p>
      </div>

      {/* Pagamento */}
      <div>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Pagamento</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {paymentMethod.name}
          {paymentMethod.installments > 1 && ` - ${paymentMethod.installments}x`}
        </p>
      </div>

      {/* Total */}
      <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
        <div className="flex justify-between text-2xl font-bold text-gray-900 dark:text-white">
          <span>Total</span>
          <span className="text-primary-600 dark:text-primary-400">
            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(total)}
          </span>
        </div>
      </div>
    </div>

    <div className="flex gap-3 mt-6">
      <button
        onClick={onBack}
        disabled={isProcessing}
        className="flex-1 px-6 py-3 rounded-lg font-semibold border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
      >
        <ArrowLeftIcon className="w-5 h-5" />
        Voltar
      </button>
      <button
        onClick={onFinish}
        disabled={isProcessing}
        className="flex-1 px-6 py-3 rounded-lg font-semibold bg-green-600 hover:bg-green-700 text-white transition-colors shadow-lg shadow-green-600/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {isProcessing ? (
          <>
            <LoadingSpinner size="sm" />
            Processando...
          </>
        ) : (
          <>
            <CheckCircleIcon className="w-5 h-5" />
            Finalizar Pedido
          </>
        )}
      </button>
    </div>
  </motion.div>
);

export default CheckoutPage;
