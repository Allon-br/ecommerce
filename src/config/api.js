/**
 * Configuração centralizada da API Allon
 * 
 * Este arquivo contém as configurações da API que podem ser alteradas
 * facilmente sem precisar modificar múltiplos arquivos.
 */

export const ALLON_CONFIG = {
  baseURL: import.meta.env.VITE_ALLON_BASE_URL || 'https://api.allon.cloud/api',
  timeout: 30000,
  appToken: import.meta.env.VITE_ALLON_APP_TOKEN || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZGFwbGljYWNhbyI6IjE5IiwiY2hhdmVfMSI6IjA2YTAzZDQwLWEzMTktMTFmMC1hYWM1LTRiMWMxMGUzYjc2NCIsImNoYXZlXzIiOiJlZjNkM2QwZC05MDU0LTQ2MjAtYWZlNi1lNmZlYjVjY2E0ODAiLCJpYXQiOjE3NTk3OTg4MzJ9.dLvxP4eijVcdSKXEB7xxmNbOw5mSFATte4Bhp-_74_M',
  storeCode: import.meta.env.VITE_ALLON_STORE_CODE || 'htorres', // Código padrão da loja
};

/**
 * Headers padrão para requisições Allon
 */
export const ALLON_HEADERS = {
  'Content-Type': 'application/json',
  'all-token': ALLON_CONFIG.appToken,
};

/**
 * Endpoints da API Allon
 */
export const ALLON_ENDPOINTS = {
  // Autenticação
  auth: {
    login: '/store/customer/auth',
    register: '/store/customer/register',
    googleOAuth: '/store/customer/g/oauth',
    refreshToken: '/store/customer/refresh',
  },
  
  // Cliente
  customer: {
    get: '/store/customer',
    update: '/store/customer',
    updatePassword: '/store/customer/password',
    addresses: '/store/customer/address',
    cards: '/store/customer/cards',
  },
  
  // Catálogo
  catalog: {
    categories: '/store/category',
    products: '/store/product', // Endpoint correto é singular
    search: '/store/product/search', // Corrigido para singular
    productByEan: '/store/product',
    similarProducts: '/store/product/similar',
    brands: '/store/brand',
  },
  
  // Loja
  store: {
    preferences: '/store/preferences',
    centralized: '/store/centralized',
  },
  
  // Metadata
  metadata: {
    init: '/store/customer/metadata',
    action: '/store/customer/metadata/action',
  },
  
  // Pedidos (quando disponível)
  orders: {
    list: '/store/order',
    get: '/store/order',
    create: '/store/order',
    cancel: '/store/order',
    tracking: '/store/order',
  },
};

export default ALLON_CONFIG;


