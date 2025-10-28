import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { toast } from 'react-hot-toast';
import useAuthStore from '@stores/authStore';
import useMetadataStore from '@stores/metadataStore';

// Helper para calcular totais
const calculateTotals = (items = []) => {
  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  return {
    subtotal,
    discount: 0,
    total: subtotal
  };
};

const useCartStore = create(
  persist(
    (set, get) => ({
      // ===== ESTADO =====
      cart: null,
      items: [],
      subtotal: 0,
      discount: 0,
      total: 0,
      coupon: null,
      isLoading: false,
      error: null,
      isOpen: false, // Para drawer/modal do carrinho

      // ===== AÇÕES =====

      // Buscar carrinho (simplificado - usa localStorage via persist)
      fetchCart: async () => {
        set({ isLoading: true, error: null });
        try {
          const state = get();
          const totals = calculateTotals(state.items);
          set({
            ...totals,
            isLoading: false,
          });
        } catch (error) {
          set({ isLoading: false, error: error.message });
        }
      },

      // Adicionar item ao carrinho (com fallback local quando offline/deslogado)
      addItem: async (productData) => {
        set({ isLoading: true, error: null });

        const productId = productData.id || productData.idvariacaoproduto;
        const quantity = productData.quantity || 1;

        try {
          // Fallback local (sem login ou offline)
          const currentItems = [...get().items];
          const existingIndex = currentItems.findIndex((it) => (it.productId || it.idvariacaoproduto) === productId);

          if (existingIndex >= 0) {
            currentItems[existingIndex] = {
              ...currentItems[existingIndex],
              quantity: (currentItems[existingIndex].quantity || 0) + quantity,
            };
          } else {
            currentItems.push({
              productId,
              idvariacaoproduto: productData.idvariacaoproduto,
              name: productData.name || productData.nome,
              price: productData.price || productData.preco || 0,
              image: productData.image || productData.imagem,
              quantity,
            });
          }

          const totals = calculateTotals(currentItems, get().coupon);
          set({ items: currentItems, ...totals, isLoading: false });

          // Persist in IndexedDB
          const userId = useAuthStore.getState().user?.id || null;
          const scopeKey = userId ? `u:${userId}` : `g:${getDeviceId()}`;
          await idbSaveCart(scopeKey, userId, { items: currentItems, ...totals, coupon: get().coupon });
          
          // Rastrear adição ao carrinho
          useMetadataStore.getState().trackAddToCart(productData, quantity);
          
          toast.success(`${productData.name || productData.nome} adicionado ao carrinho!`);
          return { success: true, offline: true };
        } catch (e) {
          set({ isLoading: false, error: e.message });
          return { success: false, error: e.message };
        }
      },

      // Atualizar quantidade de um item
      updateItem: async (itemId, quantity) => {
        if (quantity <= 0) {
          return get().removeItem(itemId);
        }
        
        set({ isLoading: true, error: null });
        
        try {
          // Fallback local
          const updatedItems = get().items.map((it) => {
            if ((it.productId || it.idvariacaoproduto) === itemId) {
              return { ...it, quantity };
            }
            return it;
          });
          const totals = calculateTotals(updatedItems, get().coupon);
          set({ items: updatedItems, ...totals, isLoading: false });
          const userId = useAuthStore.getState().user?.id || null;
          const scopeKey = userId ? `u:${userId}` : `g:${getDeviceId()}`;
          await idbSaveCart(scopeKey, userId, { items: updatedItems, ...totals, coupon: get().coupon });
          return { success: true, offline: true };
        } catch (e) {
          set({ isLoading: false, error: e.message });
          return { success: false, error: e.message };
        }
      },

      // Remover item do carrinho
      removeItem: async (itemId) => {
        set({ isLoading: true, error: null });
        
        try {
          // Fallback local
          const remaining = get().items.filter((it) => (it.productId || it.idvariacaoproduto) !== itemId);
          const totals = calculateTotals(remaining, get().coupon);
          set({ items: remaining, ...totals, isLoading: false });
          const userId = useAuthStore.getState().user?.id || null;
          const scopeKey = userId ? `u:${userId}` : `g:${getDeviceId()}`;
          await idbSaveCart(scopeKey, userId, { items: remaining, ...totals, coupon: get().coupon });
          
          // Rastrear remoção do carrinho
          const removedItem = get().items.find(it => (it.productId || it.idvariacaoproduto) === itemId);
          if (removedItem) {
            useMetadataStore.getState().trackRemoveFromCart(removedItem);
          }
          
          toast.success('Item removido do carrinho');
          return { success: true, offline: true };
        } catch (e) {
          set({ isLoading: false, error: e.message });
          return { success: false, error: e.message };
        }
      },

      // Limpar carrinho
      clearCart: async () => {
        set({ isLoading: true, error: null });
        
        try {
          // Fallback local
          set({
            cart: null,
            items: [],
            subtotal: 0,
            discount: 0,
            total: 0,
            coupon: null,
            isLoading: false,
          });
          const userId = useAuthStore.getState().user?.id || null;
          const scopeKey = userId ? `u:${userId}` : `g:${getDeviceId()}`;
          await idbDeleteCart(scopeKey);
          
          // Rastrear limpeza do carrinho
          useMetadataStore.getState().trackClearCart();
          
          toast.success('Carrinho limpo');
          return { success: true, offline: true };
        } catch (e) {
          set({ isLoading: false, error: e.message });
          return { success: false, error: e.message };
        }
      },

      // Aplicar cupom
      applyCoupon: async (couponCode) => {
        set({ isLoading: true, error: null });
        
        try {
          // Lógica local de cupom simples (exemplo): DESCONTO10 = 10%
          let coupon = null;
          if (couponCode && couponCode.toUpperCase() === 'DESCONTO10') {
            coupon = { code: 'DESCONTO10', type: 'percentage', value: 10 };
          } else {
            throw new Error('Cupom inválido');
          }
          const totals = calculateTotals(get().items, coupon);
          set({ coupon, ...totals, isLoading: false });
          const userId = useAuthStore.getState().user?.id || null;
          const scopeKey = userId ? `u:${userId}` : `g:${getDeviceId()}`;
          await idbSaveCart(scopeKey, userId, { items: get().items, ...totals, coupon });
          toast.success('Cupom aplicado com sucesso!');
          return { success: true };
        } catch (error) {
          set({ isLoading: false, error: error.message });
          toast.error(error.message || 'Cupom inválido');
          return { success: false, error: error.message };
        }
      },

      // Remover cupom
      removeCoupon: async () => {
        set({ isLoading: true, error: null });
        
        try {
          const totals = calculateTotals(get().items, null);
          set({ coupon: null, ...totals, isLoading: false });
          const userId = useAuthStore.getState().user?.id || null;
          const scopeKey = userId ? `u:${userId}` : `g:${getDeviceId()}`;
          await idbSaveCart(scopeKey, userId, { items: get().items, ...totals, coupon: null });
          toast.success('Cupom removido');
          return { success: true };
        } catch (error) {
          set({ isLoading: false, error: error.message });
          toast.error('Erro ao remover cupom');
          return { success: false, error: error.message };
        }
      },

      // ===== AÇÕES DE UI =====

      // Abrir/fechar drawer do carrinho
      toggleCart: () => {
        set({ isOpen: !get().isOpen });
      },

      openCart: () => {
        set({ isOpen: true });
      },

      closeCart: () => {
        set({ isOpen: false });
      },

      // ===== UTILITÁRIOS =====

      // Obter quantidade total de itens
      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },

      // Verificar se produto está no carrinho
      isInCart: (productId) => {
        return get().items.some(item => 
          item.productId === productId || 
          item.idvariacaoproduto === productId
        );
      },

      // Obter quantidade de um produto específico
      getItemQuantity: (productId) => {
        const item = get().items.find(item => 
          item.productId === productId || 
          item.idvariacaoproduto === productId
        );
        return item ? item.quantity : 0;
      },

      // Verificar se carrinho está vazio
      isEmpty: () => {
        return get().items.length === 0;
      },

      // Obter resumo do carrinho
      getSummary: () => {
        const { items, subtotal, discount, total, coupon } = get();
        return {
          itemsCount: items.length,
          totalItems: get().getTotalItems(),
          subtotal,
          discount,
          total,
          coupon,
          savings: discount > 0 ? discount : 0,
        };
      },

      // Limpar erro
      clearError: () => {
        set({ error: null });
      },

      // Sincronizar com localStorage (para carrinho offline)
      syncWithStorage: () => {
        const cartData = {
          items: get().items,
          subtotal: get().subtotal,
          discount: get().discount,
          total: get().total,
          coupon: get().coupon,
        };
        localStorage.setItem('cart_backup', JSON.stringify(cartData));
      },

      // Restaurar do localStorage
      restoreFromStorage: () => {
        try {
          const cartData = localStorage.getItem('cart_backup');
          if (cartData) {
            const parsed = JSON.parse(cartData);
            set({
              items: parsed.items || [],
              subtotal: parsed.subtotal || 0,
              discount: parsed.discount || 0,
              total: parsed.total || 0,
              coupon: parsed.coupon || null,
            });
          }
        } catch (error) {
          console.warn('Erro ao restaurar carrinho do localStorage:', error);
        }
      },
    }),
    {
      name: 'cart-storage',
      partialize: (state) => ({
        items: state.items,
        subtotal: state.subtotal,
        discount: state.discount,
        total: state.total,
        coupon: state.coupon,
      }),
    }
  )
);

export default useCartStore;
