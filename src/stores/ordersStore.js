import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { toast } from 'react-hot-toast';
import axios from 'axios';

// Configuração da API Allon
const allonApi = axios.create({
  baseURL: 'https://api.allon.cloud/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'all-token': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZGFwbGljYWNhbyI6IjE5IiwiY2hhdmVfMSI6IjA2YTAzZDQwLWEzMTktMTFmMC1hYWM1LTRiMWMxMGUzYjc2NCIsImNoYXZlXzIiOiJlZjNkM2QwZC05MDU0LTQ2MjAtYWZlNi1lNmZlYjVjY2E0ODAiLCJpYXQiOjE3NTk3OTg4MzJ9.dLvxP4eijVcdSKXEB7xxmNbOw5mSFATte4Bhp-_74_M',
  },
});

// Interceptor para adicionar token de autenticação
allonApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Dados fictícios de pedidos
const mockOrders = [
  {
    id: '1001',
    orderNumber: 'PED-2025-001',
    status: 'delivered', // pending, confirmed, processing, shipped, delivered, cancelled
    statusLabel: 'Entregue',
    createdAt: '2025-01-10T14:30:00',
    deliveredAt: '2025-01-15T16:45:00',
    total: 299.90,
    subtotal: 249.90,
    shipping: 30.00,
    discount: 20.00,
    items: [
      {
        id: '7',
        name: 'Camiseta Premium Básica',
        variation: 'Tamanho: M, Cor: Azul',
        quantity: 2,
        price: 89.90,
        image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80',
      },
      {
        id: '8',
        name: 'Calça Jeans Slim Fit',
        variation: 'Tamanho: 42',
        quantity: 1,
        price: 159.90,
        image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=800&q=80',
      },
    ],
    shippingAddress: {
      street: 'Rua das Flores',
      number: '123',
      complement: 'Apt 45',
      neighborhood: 'Centro',
      city: 'São Paulo',
      state: 'SP',
      zipCode: '01234-567',
    },
    payment: {
      method: 'credit_card',
      lastDigits: '1234',
      brand: 'Visa',
      installments: 3,
    },
    tracking: {
      code: 'BR123456789',
      url: 'https://rastreamento.correios.com.br/BR123456789',
      carrier: 'Correios',
      events: [
        { date: '2025-01-15T16:45:00', status: 'Entregue', description: 'Objeto entregue ao destinatário' },
        { date: '2025-01-15T09:30:00', status: 'Saiu para entrega', description: 'Objeto saiu para entrega' },
        { date: '2025-01-13T14:20:00', status: 'Em trânsito', description: 'Objeto em trânsito - por favor aguarde' },
        { date: '2025-01-11T10:15:00', status: 'Postado', description: 'Objeto postado' },
      ],
    },
  },
  {
    id: '1002',
    orderNumber: 'PED-2025-002',
    status: 'shipped',
    statusLabel: 'Em transporte',
    createdAt: '2025-01-12T10:20:00',
    estimatedDelivery: '2025-01-18T23:59:59',
    total: 189.90,
    subtotal: 159.90,
    shipping: 30.00,
    discount: 0,
    items: [
      {
        id: '9',
        name: 'Tênis Esportivo Running Pro',
        variation: 'Tamanho: 42, Cor: Preto',
        quantity: 1,
        price: 159.90,
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80',
      },
    ],
    shippingAddress: {
      street: 'Av. Paulista',
      number: '1000',
      complement: '',
      neighborhood: 'Bela Vista',
      city: 'São Paulo',
      state: 'SP',
      zipCode: '01310-100',
    },
    payment: {
      method: 'pix',
      lastDigits: null,
      brand: null,
      installments: 1,
    },
    tracking: {
      code: 'BR987654321',
      url: 'https://rastreamento.correios.com.br/BR987654321',
      carrier: 'Correios',
      events: [
        { date: '2025-01-14T11:00:00', status: 'Em trânsito', description: 'Objeto em trânsito entre unidades' },
        { date: '2025-01-13T08:30:00', status: 'Postado', description: 'Objeto postado pelos Correios' },
      ],
    },
  },
  {
    id: '1003',
    orderNumber: 'PED-2025-003',
    status: 'processing',
    statusLabel: 'Preparando envio',
    createdAt: '2025-01-14T16:45:00',
    estimatedDelivery: '2025-01-20T23:59:59',
    total: 449.70,
    subtotal: 449.70,
    shipping: 0,
    discount: 50.00,
    items: [
      {
        id: '10',
        name: 'Jaqueta de Couro Premium',
        variation: 'Tamanho: G, Cor: Marrom',
        quantity: 1,
        price: 299.90,
        image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&q=80',
      },
      {
        id: '11',
        name: 'Boné Snapback Premium',
        variation: 'Cor: Preto',
        quantity: 2,
        price: 74.90,
        image: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=800&q=80',
      },
    ],
    shippingAddress: {
      street: 'Rua Augusta',
      number: '500',
      complement: 'Loja 3',
      neighborhood: 'Consolação',
      city: 'São Paulo',
      state: 'SP',
      zipCode: '01305-000',
    },
    payment: {
      method: 'credit_card',
      lastDigits: '5678',
      brand: 'Mastercard',
      installments: 6,
    },
    tracking: null,
  },
  {
    id: '1004',
    orderNumber: 'PED-2024-125',
    status: 'cancelled',
    statusLabel: 'Cancelado',
    createdAt: '2024-12-28T09:15:00',
    cancelledAt: '2024-12-29T14:30:00',
    total: 129.90,
    subtotal: 129.90,
    shipping: 0,
    discount: 0,
    items: [
      {
        id: '12',
        name: 'Mochila Executiva Premium',
        variation: 'Cor: Cinza',
        quantity: 1,
        price: 129.90,
        image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80',
      },
    ],
    shippingAddress: {
      street: 'Rua das Flores',
      number: '123',
      complement: 'Apt 45',
      neighborhood: 'Centro',
      city: 'São Paulo',
      state: 'SP',
      zipCode: '01234-567',
    },
    payment: {
      method: 'boleto',
      lastDigits: null,
      brand: null,
      installments: 1,
    },
    tracking: null,
    cancellationReason: 'Solicitado pelo cliente',
  },
];

const useOrdersStore = create(
  persist(
    (set, get) => ({
      // ===== ESTADO =====
      orders: mockOrders,
      currentOrder: null,
      isLoading: false,
      error: null,
      filters: {
        status: 'all', // all, pending, confirmed, processing, shipped, delivered, cancelled
        dateRange: 'all', // all, last7days, last30days, last90days, lastYear
        search: '',
      },

      // ===== AÇÕES =====

      // Buscar todos os pedidos (preparado para API Allon)
      fetchOrders: async (params = {}) => {
        set({ isLoading: true, error: null });

        try {
          // TODO: Integrar com API Allon
          // const response = await allonApi.get('/store/order', { params });
          
          // Simulação de delay de rede
          await new Promise(resolve => setTimeout(resolve, 500));

          // Por enquanto, usar dados mockados
          let filteredOrders = [...mockOrders];

          // Aplicar filtros
          if (params.status && params.status !== 'all') {
            filteredOrders = filteredOrders.filter(order => order.status === params.status);
          }

          if (params.search) {
            const searchLower = params.search.toLowerCase();
            filteredOrders = filteredOrders.filter(order => 
              order.orderNumber.toLowerCase().includes(searchLower) ||
              order.items.some(item => item.name.toLowerCase().includes(searchLower))
            );
          }

          // Ordenar por data (mais recente primeiro)
          filteredOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

          set({ orders: filteredOrders, isLoading: false });
          return { success: true, data: filteredOrders };
        } catch (error) {
          const errorMessage = error.response?.data?.message || error.message || 'Erro ao buscar pedidos';
          set({ isLoading: false, error: errorMessage });
          toast.error(errorMessage);
          return { success: false, error: errorMessage };
        }
      },

      // Buscar detalhes de um pedido (preparado para API Allon)
      fetchOrder: async (orderId) => {
        set({ isLoading: true, error: null });

        try {
          // TODO: Integrar com API Allon
          // const response = await allonApi.get(`/store/order/${orderId}`);
          
          // Simulação de delay de rede
          await new Promise(resolve => setTimeout(resolve, 300));

          const order = mockOrders.find(o => o.id === orderId);
          
          if (!order) {
            throw new Error('Pedido não encontrado');
          }

          set({ currentOrder: order, isLoading: false });
          return { success: true, data: order };
        } catch (error) {
          const errorMessage = error.message || 'Erro ao buscar pedido';
          set({ isLoading: false, error: errorMessage });
          toast.error(errorMessage);
          return { success: false, error: errorMessage };
        }
      },

      // Criar pedido (preparado para API Allon)
      createOrder: async (orderData) => {
        set({ isLoading: true, error: null });

        try {
          // TODO: Integrar com API Allon
          // const response = await allonApi.post('/store/order', orderData);
          
          // Simulação de criação local
          const newOrder = {
            id: Date.now().toString(),
            orderNumber: `PED-${new Date().getFullYear()}-${String(get().orders.length + 1).padStart(3, '0')}`,
            status: 'pending',
            statusLabel: 'Aguardando confirmação',
            createdAt: new Date().toISOString(),
            ...orderData,
          };

          const updatedOrders = [newOrder, ...get().orders];
          set({ orders: updatedOrders, isLoading: false });

          toast.success('Pedido realizado com sucesso!');
          return { success: true, data: newOrder };
        } catch (error) {
          const errorMessage = error.response?.data?.message || error.message || 'Erro ao criar pedido';
          set({ isLoading: false, error: errorMessage });
          toast.error(errorMessage);
          return { success: false, error: errorMessage };
        }
      },

      // Cancelar pedido (preparado para API Allon)
      cancelOrder: async (orderId, reason) => {
        set({ isLoading: true, error: null });

        try {
          // TODO: Integrar com API Allon
          // const response = await allonApi.post(`/store/order/${orderId}/cancel`, { reason });
          
          // Simulação de delay
          await new Promise(resolve => setTimeout(resolve, 500));

          const updatedOrders = get().orders.map(order => {
            if (order.id === orderId) {
              return {
                ...order,
                status: 'cancelled',
                statusLabel: 'Cancelado',
                cancelledAt: new Date().toISOString(),
                cancellationReason: reason,
              };
            }
            return order;
          });

          set({ orders: updatedOrders, isLoading: false });

          // Atualizar pedido atual se for o mesmo
          if (get().currentOrder?.id === orderId) {
            const updatedOrder = updatedOrders.find(o => o.id === orderId);
            set({ currentOrder: updatedOrder });
          }

          toast.success('Pedido cancelado com sucesso!');
          return { success: true };
        } catch (error) {
          const errorMessage = error.response?.data?.message || error.message || 'Erro ao cancelar pedido';
          set({ isLoading: false, error: errorMessage });
          toast.error(errorMessage);
          return { success: false, error: errorMessage };
        }
      },

      // Rastrear pedido (preparado para API Allon)
      trackOrder: async (orderId) => {
        try {
          // TODO: Integrar com API Allon ou serviço de rastreamento
          const order = get().orders.find(o => o.id === orderId) || get().currentOrder;
          
          if (!order || !order.tracking) {
            throw new Error('Informações de rastreamento não disponíveis');
          }

          return { success: true, data: order.tracking };
        } catch (error) {
          toast.error(error.message);
          return { success: false, error: error.message };
        }
      },

      // Atualizar filtros
      updateFilters: (filters) => {
        set({ filters: { ...get().filters, ...filters } });
        
        // Recarregar pedidos com novos filtros
        get().fetchOrders(filters);
      },

      // Resetar filtros
      resetFilters: () => {
        const defaultFilters = {
          status: 'all',
          dateRange: 'all',
          search: '',
        };
        set({ filters: defaultFilters });
        get().fetchOrders(defaultFilters);
      },

      // Limpar pedido atual
      clearCurrentOrder: () => {
        set({ currentOrder: null });
      },

      // Limpar erro
      clearError: () => {
        set({ error: null });
      },

      // Obter pedidos por status
      getOrdersByStatus: (status) => {
        if (status === 'all') return get().orders;
        return get().orders.filter(order => order.status === status);
      },

      // Contar pedidos por status
      countByStatus: () => {
        const orders = get().orders;
        return {
          all: orders.length,
          pending: orders.filter(o => o.status === 'pending').length,
          confirmed: orders.filter(o => o.status === 'confirmed').length,
          processing: orders.filter(o => o.status === 'processing').length,
          shipped: orders.filter(o => o.status === 'shipped').length,
          delivered: orders.filter(o => o.status === 'delivered').length,
          cancelled: orders.filter(o => o.status === 'cancelled').length,
        };
      },

      // Obter estatísticas
      getStats: () => {
        const orders = get().orders;
        const deliveredOrders = orders.filter(o => o.status === 'delivered');
        
        return {
          totalOrders: orders.length,
          totalSpent: deliveredOrders.reduce((sum, order) => sum + order.total, 0),
          averageOrderValue: deliveredOrders.length > 0 
            ? deliveredOrders.reduce((sum, order) => sum + order.total, 0) / deliveredOrders.length 
            : 0,
          lastOrderDate: orders.length > 0 ? orders[0].createdAt : null,
        };
      },
    }),
    {
      name: 'orders-storage',
      partialize: (state) => ({
        orders: state.orders,
      }),
    }
  )
);

export default useOrdersStore;

