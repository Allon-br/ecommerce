import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Store para gerenciar variações de produtos Allon
 * Inclui lista de espera e preferências de visualização
 */
const useAllonVariationStore = create(
  persist(
    (set, get) => ({
      // Estado de variações processadas (cache)
      processedProducts: {},

      // Lista de espera (backup local)
      waitlistEntries: {},

      // Preferências de exibição
      preferences: {
        showOutOfStock: true,
        showPrices: true,
        showStock: true,
        showWaitlistButton: true,
        compactMode: false,
        autoSelectFirstAvailable: true
      },

      /**
       * Armazena dados processados de um produto
       */
      setProcessedProduct: (productId, data) => {
        set((state) => ({
          processedProducts: {
            ...state.processedProducts,
            [productId]: {
              ...data,
              lastUpdated: Date.now()
            }
          }
        }));
      },

      /**
       * Obtém dados processados de um produto
       */
      getProcessedProduct: (productId) => {
        const state = get();
        const data = state.processedProducts[productId];
        
        if (!data) return null;

        // Cache válido por 5 minutos
        const isValid = Date.now() - data.lastUpdated < 5 * 60 * 1000;
        return isValid ? data : null;
      },

      /**
       * Remove produto do cache
       */
      clearProcessedProduct: (productId) => {
        set((state) => {
          const newProducts = { ...state.processedProducts };
          delete newProducts[productId];
          return { processedProducts: newProducts };
        });
      },

      /**
       * Adiciona entrada na lista de espera
       */
      addWaitlistEntry: (variationId, customerData) => {
        set((state) => {
          const entries = state.waitlistEntries[variationId] || [];
          
          // Verificar duplicatas
          const exists = entries.some(
            e => e.email.toLowerCase() === customerData.email.toLowerCase()
          );

          if (exists) {
            return state;
          }

          return {
            waitlistEntries: {
              ...state.waitlistEntries,
              [variationId]: [
                ...entries,
                {
                  ...customerData,
                  registeredAt: Date.now(),
                  notified: false
                }
              ]
            }
          };
        });
      },

      /**
       * Obtém lista de espera de uma variação
       */
      getWaitlistEntries: (variationId) => {
        const state = get();
        return state.waitlistEntries[variationId] || [];
      },

      /**
       * Verifica se usuário está na lista de espera
       */
      isInWaitlist: (variationId, email) => {
        const entries = get().getWaitlistEntries(variationId);
        return entries.some(
          e => e.email.toLowerCase() === email.toLowerCase()
        );
      },

      /**
       * Remove entrada da lista de espera
       */
      removeWaitlistEntry: (variationId, email) => {
        set((state) => {
          const entries = state.waitlistEntries[variationId] || [];
          return {
            waitlistEntries: {
              ...state.waitlistEntries,
              [variationId]: entries.filter(
                e => e.email.toLowerCase() !== email.toLowerCase()
              )
            }
          };
        });
      },

      /**
       * Marca entrada como notificada
       */
      markAsNotified: (variationId, email) => {
        set((state) => {
          const entries = state.waitlistEntries[variationId] || [];
          return {
            waitlistEntries: {
              ...state.waitlistEntries,
              [variationId]: entries.map(e =>
                e.email.toLowerCase() === email.toLowerCase()
                  ? { ...e, notified: true, notifiedAt: Date.now() }
                  : e
              )
            }
          };
        });
      },

      /**
       * Obtém todas as listas de espera do usuário
       */
      getUserWaitlists: (email) => {
        const state = get();
        const userLists = [];

        Object.entries(state.waitlistEntries).forEach(([variationId, entries]) => {
          const userEntry = entries.find(
            e => e.email.toLowerCase() === email.toLowerCase()
          );
          if (userEntry) {
            userLists.push({
              variationId: parseInt(variationId),
              ...userEntry
            });
          }
        });

        return userLists;
      },

      /**
       * Atualiza preferências
       */
      updatePreferences: (newPreferences) => {
        set((state) => ({
          preferences: {
            ...state.preferences,
            ...newPreferences
          }
        }));
      },

      /**
       * Obtém preferência específica
       */
      getPreference: (key) => {
        return get().preferences[key];
      },

      /**
       * Reseta preferências para padrão
       */
      resetPreferences: () => {
        set({
          preferences: {
            showOutOfStock: true,
            showPrices: true,
            showStock: true,
            showWaitlistButton: true,
            compactMode: false,
            autoSelectFirstAvailable: true
          }
        });
      },

      /**
       * Limpa todo o cache
       */
      clearCache: () => {
        set({ processedProducts: {} });
      },

      /**
       * Limpa tudo (cache e listas de espera)
       */
      clearAll: () => {
        set({
          processedProducts: {},
          waitlistEntries: {}
        });
      },

      /**
       * Estatísticas gerais
       */
      getStats: () => {
        const state = get();
        
        let totalWaitlistEntries = 0;
        let variationsWithWaitlist = 0;

        Object.values(state.waitlistEntries).forEach(entries => {
          if (entries.length > 0) {
            variationsWithWaitlist++;
            totalWaitlistEntries += entries.length;
          }
        });

        return {
          cachedProducts: Object.keys(state.processedProducts).length,
          totalWaitlistEntries,
          variationsWithWaitlist
        };
      }
    }),
    {
      name: 'allon-variation-store',
      version: 1,
      // Apenas persistir listas de espera e preferências
      partialize: (state) => ({
        waitlistEntries: state.waitlistEntries,
        preferences: state.preferences
      })
    }
  )
);

export default useAllonVariationStore;
