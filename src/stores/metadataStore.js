import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axios from 'axios';

// Gerar UUID v4 simples sem dependências externas
const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

const useMetadataStore = create(
  persist(
    (set, get) => ({
      // ===== ESTADO =====
      uniqueId: null,
      isInitialized: false,
      deviceInfo: null,
      actionsQueue: [],
      isOnline: true,

      // ===== AÇÕES =====

      // Inicializar metadata
      initialize: async () => {
        if (get().isInitialized) {
          return { success: true, uniqueId: get().uniqueId };
        }

        try {
          // Gerar ou recuperar unique_id
          let uniqueId = get().uniqueId;
          if (!uniqueId) {
            uniqueId = generateUUID();
            set({ uniqueId });
          }

          // Coletar informações do dispositivo
          const deviceInfo = {
            unique_id: uniqueId,
            isbrowser: true,
            osversion: navigator.platform || 'Unknown',
            useragent: navigator.userAgent,
            browsername: getBrowserName(),
            os: getOS(),
            screenWidth: window.screen.width,
            screenHeight: window.screen.height,
            language: navigator.language,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          };

          set({ deviceInfo, isInitialized: true });

          // Enviar metadata inicial para a API Allon
          const token = localStorage.getItem('auth_token');
          const storeCode = localStorage.getItem('store_code') || '1';
          
          const headers = {
            'all-token': import.meta.env.VITE_ALLON_APP_TOKEN,
            'Content-Type': 'application/json',
          };

          if (token) {
            headers['Authorization'] = `Bearer ${token}`;
          }

          await axios.post(
            'https://api.allon.cloud/api/store/customer/metadata',
            deviceInfo,
            {
              params: { store_code: storeCode },
              headers,
            }
          );

          return { success: true, uniqueId };
        } catch (error) {
          console.error('Erro ao inicializar metadata:', error);
          // Continuar mesmo com erro, pois é não-crítico
          set({ isInitialized: true });
          return { success: false, error: error.message };
        }
      },

      // Rastrear ação do usuário
      trackAction: async (actionId, detailActionId, additionalData = {}) => {
        try {
          const uniqueId = get().uniqueId;
          const token = localStorage.getItem('auth_token');
          const storeCode = localStorage.getItem('store_code') || '1';

          // Dados da ação
          const actionData = {
            unique_id: uniqueId,
            action_id: actionId,
            detail_action_id: detailActionId,
            ...additionalData,
            timestamp: new Date().toISOString(),
          };

          // Se estiver offline, adicionar à fila
          if (!get().isOnline) {
            set({ 
              actionsQueue: [...get().actionsQueue, actionData] 
            });
            return { success: true, queued: true };
          }

          // Enviar para API Allon
          const headers = {
            'all-token': import.meta.env.VITE_ALLON_APP_TOKEN,
            'Content-Type': 'application/json',
          };

          if (token) {
            headers['Authorization'] = `Bearer ${token}`;
          }

          await axios.post(
            'https://api.allon.cloud/api/store/customer/metadata/action',
            actionData,
            {
              params: { store_code: storeCode },
              headers,
            }
          );

          return { success: true };
        } catch (error) {
          console.error('Erro ao rastrear ação:', error);
          // Adicionar à fila em caso de erro
          const actionData = {
            unique_id: get().uniqueId,
            action_id: actionId,
            detail_action_id: detailActionId,
            ...additionalData,
            timestamp: new Date().toISOString(),
          };
          
          set({ 
            actionsQueue: [...get().actionsQueue, actionData] 
          });
          
          return { success: false, error: error.message };
        }
      },

      // Processar fila de ações pendentes
      processQueue: async () => {
        const queue = get().actionsQueue;
        if (queue.length === 0) return { success: true };

        const token = localStorage.getItem('auth_token');
        const storeCode = localStorage.getItem('store_code') || '1';
        
        const headers = {
          'all-token': import.meta.env.VITE_ALLON_APP_TOKEN,
          'Content-Type': 'application/json',
        };

        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        const successfulActions = [];
        
        for (const action of queue) {
          try {
            await axios.post(
              'https://api.allon.cloud/api/store/customer/metadata/action',
              action,
              {
                params: { store_code: storeCode },
                headers,
              }
            );
            successfulActions.push(action);
          } catch (error) {
            console.error('Erro ao processar ação da fila:', error);
            break; // Para na primeira falha
          }
        }

        // Remover ações processadas com sucesso
        const remainingQueue = queue.filter(
          action => !successfulActions.includes(action)
        );
        
        set({ actionsQueue: remainingQueue });
        
        return { 
          success: true, 
          processed: successfulActions.length,
          remaining: remainingQueue.length 
        };
      },

      // Definir status online/offline
      setOnline: (isOnline) => {
        const wasOffline = !get().isOnline;
        set({ isOnline });
        
        // Se voltou a ficar online, processar fila
        if (isOnline && wasOffline) {
          get().processQueue();
        }
      },

      // ===== MÉTODOS DE RASTREAMENTO ESPECÍFICOS =====

      // Rastrear visualização de produto
      trackProductView: (product) => {
        return get().trackAction('product', 'click', {
          complete_detail: product.name || product.nome,
          idproduto: product.id || product.idproduto,
          idvariacaoproduto: product.idvariacaoproduto || null,
          idprodutocategoria: product.idprodutocategoria || null,
          nivelcategoria: product.nivelcategoria || null,
        });
      },

      // Rastrear abertura de produto
      trackProductOpen: (product) => {
        return get().trackAction('product', 'open', {
          complete_detail: product.name || product.nome,
          idproduto: product.id || product.idproduto,
          idvariacaoproduto: product.idvariacaoproduto || null,
        });
      },

      // Rastrear busca
      trackSearch: (query, resultsCount = 0) => {
        return get().trackAction('product', 'search', {
          complete_detail: query,
          results_count: resultsCount,
        });
      },

      // Rastrear navegação por categoria
      trackCategoryView: (category, level = 1) => {
        return get().trackAction('product', 'category', {
          complete_detail: category.name || category.categoria,
          idprodutocategoria: category.id || category.idprodutocategoria,
          nivelcategoria: level,
        });
      },

      // Rastrear adição ao carrinho
      trackAddToCart: (product, quantity = 1) => {
        return get().trackAction('cart', 'addToCart', {
          complete_detail: product.name || product.nome,
          idproduto: product.id || product.idproduto,
          idvariacaoproduto: product.idvariacaoproduto || null,
          quantity,
        });
      },

      // Rastrear remoção do carrinho
      trackRemoveFromCart: (product) => {
        return get().trackAction('cart', 'removeFromCart', {
          complete_detail: product.name || product.nome,
          idproduto: product.id || product.idproduto,
          idvariacaoproduto: product.idvariacaoproduto || null,
        });
      },

      // Rastrear limpeza do carrinho
      trackClearCart: () => {
        return get().trackAction('cart', 'clearCart', {
          complete_detail: 'Carrinho limpo',
        });
      },

      // Rastrear checkout
      trackCheckout: (total, itemsCount) => {
        return get().trackAction('cart', 'checkout', {
          complete_detail: `Checkout - ${itemsCount} itens - R$ ${total}`,
          total,
          items_count: itemsCount,
        });
      },

      // Rastrear localização (se disponível)
      trackLocation: async (latitude, longitude) => {
        try {
          const token = localStorage.getItem('auth_token');
          await get().trackAction('location', 'update', {
            lat: latitude,
            lng: longitude,
            token: token || '',
          });
        } catch (error) {
          console.error('Erro ao rastrear localização:', error);
        }
      },

      // Resetar store
      reset: () => {
        set({
          uniqueId: null,
          isInitialized: false,
          deviceInfo: null,
          actionsQueue: [],
          isOnline: true,
        });
      },
    }),
    {
      name: 'metadata-storage',
      partialize: (state) => ({
        uniqueId: state.uniqueId,
        deviceInfo: state.deviceInfo,
        actionsQueue: state.actionsQueue,
      }),
    }
  )
);

// ===== FUNÇÕES AUXILIARES =====

const getBrowserName = () => {
  const userAgent = navigator.userAgent;
  
  if (userAgent.includes('Firefox')) return 'Firefox';
  if (userAgent.includes('Chrome')) return 'Chrome';
  if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) return 'Safari';
  if (userAgent.includes('Edge')) return 'Edge';
  if (userAgent.includes('Opera') || userAgent.includes('OPR')) return 'Opera';
  if (userAgent.includes('MSIE') || userAgent.includes('Trident')) return 'Internet Explorer';
  
  return 'Unknown';
};

const getOS = () => {
  const userAgent = navigator.userAgent;
  
  if (userAgent.includes('Win')) return 'Windows';
  if (userAgent.includes('Mac')) return 'Mac OS';
  if (userAgent.includes('Linux')) return 'Linux';
  if (userAgent.includes('Android')) return 'Android';
  if (userAgent.includes('iOS') || userAgent.includes('iPhone') || userAgent.includes('iPad')) return 'iOS';
  
  return 'Unknown';
};

export default useMetadataStore;

