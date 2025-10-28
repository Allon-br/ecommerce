import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * CheckoutStore
 * 
 * Gerencia o estado do fluxo de checkout com persistência
 * 
 * Etapas:
 * 1. cart - Confirmação do carrinho
 * 2. address - Endereço de entrega
 * 3. payment - Forma de pagamento
 * 4. review - Revisão final
 * 5. success - Pedido confirmado
 */

const useCheckoutStore = create(
  persist(
    (set, get) => ({
      // Estado atual
      currentStep: 'cart',
      completedSteps: [],
      
      // Dados do checkout
      shippingAddress: null,
      shippingMethod: null,
      paymentMethod: null,
      customerData: null,
      
      // Validações
      cartValidated: false,
      addressValidated: false,
      paymentValidated: false,
      
      // Loading states
      isValidating: false,
      isCalculatingShipping: false,
      isProcessingOrder: false,
      
      // Erros
      errors: {},
      
      /**
       * Navegar para próximo passo
       */
      goToNextStep: () => {
        const steps = ['cart', 'address', 'payment', 'review', 'success'];
        const currentIndex = steps.indexOf(get().currentStep);
        
        if (currentIndex < steps.length - 1) {
          const currentStep = steps[currentIndex];
          const nextStep = steps[currentIndex + 1];
          
          set(state => ({
            currentStep: nextStep,
            completedSteps: [...new Set([...state.completedSteps, currentStep])]
          }));
        }
      },
      
      /**
       * Navegar para passo anterior
       */
      goToPreviousStep: () => {
        const steps = ['cart', 'address', 'payment', 'review'];
        const currentIndex = steps.indexOf(get().currentStep);
        
        if (currentIndex > 0) {
          set({ currentStep: steps[currentIndex - 1] });
        }
      },
      
      /**
       * Ir para passo específico
       */
      goToStep: (step) => {
        const steps = ['cart', 'address', 'payment', 'review', 'success'];
        const targetIndex = steps.indexOf(step);
        const currentIndex = steps.indexOf(get().currentStep);
        
        // Só permite voltar ou ir para steps já completados
        if (targetIndex <= currentIndex || get().completedSteps.includes(step)) {
          set({ currentStep: step });
        }
      },
      
      /**
       * Validar carrinho
       */
      setCartValidated: (validated) => {
        set({ cartValidated: validated });
      },
      
      /**
       * Salvar endereço de entrega
       */
      setShippingAddress: (address) => {
        set({ 
          shippingAddress: address,
          addressValidated: !!address
        });
      },
      
      /**
       * Salvar método de envio
       */
      setShippingMethod: (method) => {
        set({ shippingMethod: method });
      },
      
      /**
       * Salvar método de pagamento
       */
      setPaymentMethod: (method) => {
        set({ 
          paymentMethod: method,
          paymentValidated: !!method
        });
      },
      
      /**
       * Salvar dados do cliente
       */
      setCustomerData: (data) => {
        set({ customerData: data });
      },
      
      /**
       * Definir estado de loading
       */
      setIsValidating: (isValidating) => {
        set({ isValidating });
      },
      
      setIsCalculatingShipping: (isCalculating) => {
        set({ isCalculatingShipping: isCalculating });
      },
      
      setIsProcessingOrder: (isProcessing) => {
        set({ isProcessingOrder: isProcessing });
      },
      
      /**
       * Definir erros
       */
      setErrors: (errors) => {
        set({ errors });
      },
      
      addError: (field, message) => {
        set(state => ({
          errors: { ...state.errors, [field]: message }
        }));
      },
      
      clearError: (field) => {
        set(state => {
          const newErrors = { ...state.errors };
          delete newErrors[field];
          return { errors: newErrors };
        });
      },
      
      clearAllErrors: () => {
        set({ errors: {} });
      },
      
      /**
       * Resetar checkout após conclusão
       */
      resetCheckout: () => {
        set({
          currentStep: 'cart',
          completedSteps: [],
          shippingAddress: null,
          shippingMethod: null,
          paymentMethod: null,
          customerData: null,
          cartValidated: false,
          addressValidated: false,
          paymentValidated: false,
          isValidating: false,
          isCalculatingShipping: false,
          isProcessingOrder: false,
          errors: {}
        });
      },
      
      /**
       * Verificar se pode avançar
       */
      canProceed: () => {
        const state = get();
        
        switch (state.currentStep) {
          case 'cart':
            return state.cartValidated;
          case 'address':
            return state.addressValidated && state.shippingMethod;
          case 'payment':
            return state.paymentValidated;
          case 'review':
            return state.cartValidated && state.addressValidated && state.paymentValidated;
          default:
            return false;
        }
      },
      
      /**
       * Obter progresso do checkout (%)
       */
      getProgress: () => {
        const steps = ['cart', 'address', 'payment', 'review'];
        const currentIndex = steps.indexOf(get().currentStep);
        return ((currentIndex + 1) / steps.length) * 100;
      }
    }),
    {
      name: 'checkout-storage',
      // Persistir apenas dados essenciais
      partialize: (state) => ({
        shippingAddress: state.shippingAddress,
        shippingMethod: state.shippingMethod,
        paymentMethod: state.paymentMethod,
        customerData: state.customerData
      })
    }
  )
);

export default useCheckoutStore;
