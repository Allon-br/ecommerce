import { create } from 'zustand';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { ALLON_CONFIG, ALLON_HEADERS } from '@/config/api';
import { processAllonProduct } from '@/services/allonProductService';

// Configuração da API Allon usando configuração centralizada
const allonApi = axios.create({
  baseURL: ALLON_CONFIG.baseURL,
  timeout: ALLON_CONFIG.timeout,
  headers: ALLON_HEADERS,
});

/**
 * Processa produtos criando estrutura pai-filho para variações
 * @param {Array} products - Array de produtos da API Allon
 * @returns {Array} Array de produtos com estrutura pai-filho
 */
function processProductsWithParentChild(products) {
  const processedProducts = [];
  const productMap = new Map();

  for (const product of products) {
    // Se o produto tem variações, criar estrutura pai-filho
    if (product.variacao && product.variacao.length > 0) {
      const parentProduct = {
        // IDs do produto pai
        id: product.idproduto,
        idproduto: product.idproduto,
        
        // Informações básicas do produto pai
        nome: product.nome,
        name: product.nome,
        descricao: product.descricao,
        
        // Usar dados da primeira variação disponível como padrão
        ean: product.variacao[0]?.ean,
        
        // Range de preços baseado nas variações
        preco: Math.min(...product.variacao.map(v => parseFloat(v.vlrpromocaoecommerce || v.vlrvendaecommerce || v.vlrvenda || 0))),
        precoMax: Math.max(...product.variacao.map(v => parseFloat(v.vlrpromocaoecommerce || v.vlrvendaecommerce || v.vlrvenda || 0))),
        price: Math.min(...product.variacao.map(v => parseFloat(v.vlrpromocaoecommerce || v.vlrvendaecommerce || v.vlrvenda || 0))),
        
        // Somar estoque de todas as variações
        estoque: product.variacao.reduce((total, v) => total + (v.quantidade || 0), 0),
        stock: product.variacao.reduce((total, v) => total + (v.quantidade || 0), 0),
        
        // Usar categoria, marca etc. do produto principal
        categoria: product.categoria || product.categorias,
        marca: product.marca,
        category: product.categoria || product.categorias,
        brand: product.marca,
        
        // Estrutura de variações
        variations: product.variacao.map(variation => ({
          id: variation.idvariacaoproduto || variation.idproduto,
          idvariacaoproduto: variation.idvariacaoproduto,
          idproduto: variation.idproduto,
          sku: variation.ean,
          ean: variation.ean,
          
          nome: variation.nome,
          name: variation.nome,
          
          // Preços da variação
          preco: parseFloat(variation.vlrpromocaoecommerce || variation.vlrvendaecommerce || variation.vlrvenda || 0),
          price: parseFloat(variation.vlrpromocaoecommerce || variation.vlrvendaecommerce || variation.vlrvenda || 0),
          precoOriginal: variation.vlrpromocaoecommerce ? parseFloat(variation.vlrvendaecommerce || variation.vlrvenda || 0) : null,
          originalPrice: variation.vlrpromocaoecommerce ? parseFloat(variation.vlrvendaecommerce || variation.vlrvenda || 0) : null,
          
          // Estoque da variação
          estoque: variation.quantidade || 0,
          stock: variation.quantidade || 0,
          available: (variation.quantidade || 0) > 0,
          
          // Características/Atributos da variação
          attributes: extractVariationAttributes(variation.caracteristicas || []),
          caracteristicas: variation.caracteristicas || [],
          
          // Dados da variação
          variationData: variation
        })),
        
        // Tipos de variação (cor, tamanho, etc.)
        variationTypes: extractVariationTypes(product.variacao),
        
        // Manter dados originais
        originalData: product,
        
        // Indicar que é um produto com variações
        hasVariations: true,
        isParentProduct: true
      };
      
      processedProducts.push(parentProduct);
    } else {
      // Produto sem variações - usar estrutura normal
      const simpleProduct = {
        id: product.idproduto,
        idproduto: product.idproduto,
        nome: product.nome,
        name: product.nome,
        descricao: product.descricao,
        ean: product.ean,
        
        preco: parseFloat(product.vlrpromocaoecommerce || product.vlrvendaecommerce || product.vlrvenda || 0),
        price: parseFloat(product.vlrpromocaoecommerce || product.vlrvendaecommerce || product.vlrvenda || 0),
        precoOriginal: product.vlrpromocaoecommerce ? parseFloat(product.vlrvendaecommerce || product.vlrvenda || 0) : null,
        originalPrice: product.vlrpromocaoecommerce ? parseFloat(product.vlrvendaecommerce || product.vlrvenda || 0) : null,
        
        estoque: product.quantidade || 0,
        stock: product.quantidade || 0,
        
        categoria: product.categoria || product.categorias,
        marca: product.marca,
        category: product.categoria || product.categorias,
        brand: product.marca,
        
        originalData: product,
        hasVariations: false,
        isParentProduct: false
      };
      
      processedProducts.push(simpleProduct);
    }
  }
  
  return processedProducts;
}

/**
 * Extrai atributos das características da variação
 * @param {Array} caracteristicas - Array de características
 * @returns {Object} Objeto com atributos da variação
 */
function extractVariationAttributes(caracteristicas) {
  const attributes = {};
  
  for (const char of caracteristicas) {
    if (char.descricao && char.descricaocaracteristica) {
      const key = char.descricao.toLowerCase().replace(/\s+/g, '_');
      attributes[key] = char.descricaocaracteristica;
    }
  }
  
  return attributes;
}

/**
 * Extrai tipos de variação (cor, tamanho, etc.) de todas as variações
 * @param {Array} variations - Array de variações
 * @returns {Array} Array de tipos de variação
 */
function extractVariationTypes(variations) {
  const typesMap = new Map();
  
  for (const variation of variations) {
    if (variation.caracteristicas) {
      for (const char of variation.caracteristicas) {
        if (char.descricao && char.descricaocaracteristica) {
          const typeName = char.descricao.toLowerCase().replace(/\s+/g, '_');
          const value = char.descricaocaracteristica;
          
          if (!typesMap.has(typeName)) {
            typesMap.set(typeName, {
              name: typeName,
              label: char.descricao,
              type: inferVariationType(char.descricao, value),
              options: new Set(),
              required: true
            });
          }
          
          const typeData = typesMap.get(typeName);
          typeData.options.add({
            value: value,
            label: value,
            color: inferColorValue(char.descricao, value)
          });
        }
      }
    }
  }
  
  // Converter Set para Array
  return Array.from(typesMap.values()).map(type => ({
    ...type,
    options: Array.from(type.options)
  }));
}

/**
 * Infere o tipo de variação baseado no nome e valor
 * @param {string} name - Nome da característica
 * @param {string} value - Valor da característica
 * @returns {string} Tipo da variação
 */
function inferVariationType(name, value) {
  const lowerName = name.toLowerCase();
  
  if (lowerName.includes('cor') || lowerName.includes('color')) {
    return 'color';
  }
  
  if (lowerName.includes('tamanho') || lowerName.includes('size') || lowerName.includes('tam')) {
    return 'size';
  }
  
  return 'select';
}

/**
 * Infere valor da cor para variações de cor
 * @param {string} name - Nome da característica
 * @param {string} value - Valor da característica
 * @returns {string|null} Valor da cor em hex ou nome
 */
function inferColorValue(name, value) {
  const lowerName = name.toLowerCase();
  const lowerValue = value.toLowerCase();
  
  if (!lowerName.includes('cor') && !lowerName.includes('color')) {
    return null;
  }
  
  // Mapeamento básico de cores
  const colorMap = {
    'azul': '#3B82F6',
    'blue': '#3B82F6',
    'vermelho': '#EF4444',
    'red': '#EF4444',
    'verde': '#10B981',
    'green': '#10B981',
    'amarelo': '#F59E0B',
    'yellow': '#F59E0B',
    'preto': '#000000',
    'black': '#000000',
    'branco': '#FFFFFF',
    'white': '#FFFFFF',
    'rosa': '#EC4899',
    'pink': '#EC4899',
    'roxo': '#8B5CF6',
    'purple': '#8B5CF6',
    'violeta': '#8B5CF6',
    'laranja': '#F97316',
    'orange': '#F97316',
    'cinza': '#6B7280',
    'gray': '#6B7280',
    'marrom': '#92400E',
    'brown': '#92400E',
  };
  
  return colorMap[lowerValue] || '#6B7280';
}

const useCatalogStore = create((set, get) => ({
  // ===== ESTADO =====
  categories: [],
  products: [],
  currentProduct: null,
  brands: [],
  isLoading: false,
  error: null,
  pagination: {
    currentPage: 1,
    totalPages: 1,
    perPage: 20,
    total: 0,
  },

  // ===== AÇÕES =====

  // Buscar categorias
  getCategories: async (level = null, storeCode = 'htorres') => {
    set({ isLoading: true, error: null });
    
    try {
      if (level) {
        const response = await allonApi.get(`/store/category/${level}`, {
          params: { store_code: storeCode },
        });
        set({ categories: response.data, isLoading: false });
        return { success: true, data: response.data };
      }
      
      const [l1, l2, l3] = await Promise.all([
        allonApi.get('/store/category/1', { params: { store_code: storeCode } }),
        allonApi.get('/store/category/2', { params: { store_code: storeCode } }),
        allonApi.get('/store/category/3', { params: { store_code: storeCode } }),
      ]);
      
      const allCategories = {
        level1: l1.data,
        level2: l2.data,
        level3: l3.data,
        all: [...(l1.data || []), ...(l2.data || []), ...(l3.data || [])],
      };
      
      set({ categories: allCategories.all, isLoading: false });
      return { success: true, data: allCategories };
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Erro ao buscar categorias';
      set({ isLoading: false, error: errorMessage });
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  },

  // Buscar produtos (PÚBLICOS - não requer autenticação)
  getProducts: async (params = {}) => {
    set({ isLoading: true, error: null });
    
    try {
      const defaultParams = { store_code: 'htorres', page: 1, perpage: 20, ...params };
      // Endpoint correto é /store/product (singular) conforme documentação
      const response = await allonApi.get('/store/product', { params: defaultParams });
      
      // Processar produtos com novo sistema de variações
      const processedProducts = processProductsWithParentChild(response.data || []);
      
      set({ 
        products: processedProducts,
        pagination: {
          currentPage: defaultParams.page,
          perPage: defaultParams.perpage,
          totalPages: Math.ceil(processedProducts.length / defaultParams.perpage) || 1,
          total: processedProducts.length || 0,
        },
        isLoading: false 
      });
      
      return { success: true, data: processedProducts };
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Erro ao buscar produtos';
      const statusCode = error.response?.status;
      
      set({ isLoading: false, error: errorMessage });
      
      // Não mostrar toast de erro para 401 ou 404
      if (statusCode !== 401 && statusCode !== 404) {
        console.error('Erro ao buscar produtos da API:', errorMessage);
      }
      
      return { success: false, error: errorMessage, statusCode };
    }
  },

  // Buscar produtos (busca por texto)
  searchProducts: async (query, storeCode = 'htorres') => {
    set({ isLoading: true, error: null });
    
    try {
      // Usar endpoint /store/product com parâmetro query
      const response = await allonApi.get('/store/product', {
        params: { 
          store_code: storeCode,
          query: query,
          page: 1,
          perpage: 50
        },
      });
      
      set({ products: response.data, isLoading: false });
      return { success: true, data: response.data };
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Erro ao buscar produtos';
      set({ isLoading: false, error: errorMessage });
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  },

  // Buscar produto por EAN
  getProductByEan: async (ean, storeCode = 'htorres') => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await allonApi.get(`/store/product/${ean}`, {
        params: { store_code: storeCode },
      });
      
      set({ currentProduct: response.data, isLoading: false });
      return { success: true, data: response.data };
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Produto não encontrado';
      set({ isLoading: false, error: errorMessage });
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  },

  // Buscar múltiplos produtos por EAN (para home page)
  getProductsByEans: async (eans = [], storeCode = 'htorres') => {
    try {
      const promises = eans.map(ean => 
        allonApi.get(`/store/product/${ean}`, {
          params: { store_code: storeCode },
        }).catch(err => {
          console.log(`Produto com EAN ${ean} não encontrado`);
          return null;
        })
      );
      
      const results = await Promise.all(promises);
      const products = results
        .filter(result => result && result.data)
        .map(result => result.data)
        .flat(); // flat() porque a API retorna array
      
      return { success: true, data: products };
    } catch (error) {
      console.error('Erro ao buscar produtos por EAN:', error);
      return { success: false, error: error.message, data: [] };
    }
  },

  // Buscar produto por ID
  getProductById: async (productId, storeCode = 'htorres') => {
    set({ isLoading: true, error: null });
    
    try {
      // Primeiro tentar buscar por idproduto (mais comum na API)
      const response = await allonApi.get('/store/product', {
        params: { 
          store_code: storeCode,
          idproduto: productId
        },
      });
      
      if (response.data && response.data.length > 0) {
        set({ currentProduct: response.data[0], isLoading: false });
        return { success: true, data: response.data };
      }
      
      // Fallback: tentar buscar por idvariacaoproduto se idproduto não retornar resultado
      const fallbackResponse = await allonApi.get('/store/product', {
        params: { 
          store_code: storeCode,
          idvariacaoproduto: productId
        },
      });
      
      if (fallbackResponse.data && fallbackResponse.data.length > 0) {
        set({ currentProduct: fallbackResponse.data[0], isLoading: false });
        return { success: true, data: fallbackResponse.data };
      }
      
      throw new Error('Produto não encontrado');
      
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Produto não encontrado';
      set({ isLoading: false, error: errorMessage });
      console.error('Erro ao buscar produto por ID:', error);
      return { success: false, error: errorMessage };
    }
  },

  // Buscar variações do produto
  getProductVariations: async (productId, storeCode = 'htorres') => {
    set({ isLoading: true, error: null });
    
    try {
      // Buscar produtos com o mesmo idprodutopai (variações)
      const response = await allonApi.get('/store/product', {
        params: { 
          store_code: storeCode,
          idproduto: productId,
          perpage: 50 // Buscar até 50 variações
        },
      });
      
      // Filtrar apenas produtos que são variações (tem idvariacaoproduto e idprodutopai igual ao productId)
      const variations = response.data.filter(p => p.idvariacaoproduto && p.idprodutopai === productId);
      
      set({ isLoading: false });
      return { success: true, data: variations };
    } catch (error) {
      // Se não houver endpoint específico, retornar array vazio
      set({ isLoading: false });
      console.log('Nenhuma variação encontrada para o produto:', productId);
      return { success: false, data: [] };
    }
  },

  // Buscar produtos similares
  getSimilarProducts: async (type, id, storeCode = 'htorres', params = {}) => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await allonApi.get(`/store/product/similar/${type}/${id}`, {
        params: { store_code: storeCode, ...params },
      });
      
      set({ isLoading: false });
      return { success: true, data: response.data };
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Erro ao buscar produtos similares';
      set({ isLoading: false, error: errorMessage });
      return { success: false, error: errorMessage };
    }
  },

  // Buscar marcas
  getBrands: async (storeCode = 'htorres') => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await allonApi.get('/store/brand', {
        params: { store_code: storeCode },
      });
      
      set({ brands: response.data, isLoading: false });
      return { success: true, data: response.data };
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Erro ao buscar marcas';
      set({ isLoading: false, error: errorMessage });
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  },

  // Limpar produto atual
  clearCurrentProduct: () => {
    set({ currentProduct: null });
  },

  // Limpar erro
  clearError: () => {
    set({ error: null });
  },
}));

// Helper para uso fora de componentes (compatibilidade com código antigo)
export const catalogService = {
  getCategories: async (level, storeCode) => {
    return useCatalogStore.getState().getCategories(level, storeCode);
  },
  getProducts: async (params) => {
    return useCatalogStore.getState().getProducts(params);
  },
  searchProducts: async (query, storeCode) => {
    return useCatalogStore.getState().searchProducts(query, storeCode);
  },
  getProductByEan: async (ean, storeCode) => {
    return useCatalogStore.getState().getProductByEan(ean, storeCode);
  },
  getProductById: async (productId, storeCode) => {
    return useCatalogStore.getState().getProductById(productId, storeCode);
  },
  getProductVariations: async (productId, storeCode) => {
    return useCatalogStore.getState().getProductVariations(productId, storeCode);
  },
  getSimilarProducts: async (type, id, storeCode, params) => {
    return useCatalogStore.getState().getSimilarProducts(type, id, storeCode, params);
  },
  getBrands: async (storeCode) => {
    return useCatalogStore.getState().getBrands(storeCode);
  },
};

export default useCatalogStore;

