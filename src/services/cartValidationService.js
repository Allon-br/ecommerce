/**
 * Cart Validation Service
 * Serviço para validação e limpeza automática do carrinho
 * Remove produtos fictícios, inválidos ou de teste
 */

import { toast } from 'react-hot-toast';

/**
 * Padrões que identificam produtos fictícios/teste
 */
const FICTITIOUS_PATTERNS = {
  // Nomes de teste comuns
  testNames: [
    /^test/i,
    /^teste/i,
    /^demo/i,
    /^exemplo/i,
    /^sample/i,
    /^produto\s*teste/i,
    /^fake/i,
    /^lorem\s*ipsum/i,
    /^placeholder/i,
    /^mock/i,
    /^dummy/i
  ],
  
  // IDs suspeitos (muito baixos ou padrões de teste)
  testIds: [
    /^test-/i,
    /^demo-/i,
    /^fake-/i,
    /^mock-/i,
    /^dummy-/i,
    /^temp-/i,
    /^placeholder-/i
  ],
  
  // URLs de imagens de placeholder
  placeholderImages: [
    /placeholder\.com/i,
    /via\.placeholder/i,
    /unsplash\.com.*\?demo/i,
    /lorempixel/i,
    /placehold/i,
    /dummyimage/i,
    /fakeimg/i
  ],
  
  // EANs inválidos (muito curtos, padrões repetidos)
  invalidEans: [
    /^0+$/,
    /^1+$/,
    /^9+$/,
    /^(123)+$/,
    /^test/i
  ]
};

/**
 * Valida se um item do carrinho é fictício/teste
 * @param {Object} item - Item do carrinho
 * @returns {Object} { isValid: boolean, reason: string }
 */
export const validateCartItem = (item) => {
  if (!item) {
    return { isValid: false, reason: 'Item nulo ou indefinido' };
  }

  // Verificar campos obrigatórios
  if (!item.id || !item.name) {
    return { isValid: false, reason: 'Faltam campos obrigatórios (id ou name)' };
  }

  // Verificar nome
  const name = String(item.name || '');
  for (const pattern of FICTITIOUS_PATTERNS.testNames) {
    if (pattern.test(name)) {
      return { isValid: false, reason: `Nome de teste detectado: "${name}"` };
    }
  }

  // Verificar ID
  const id = String(item.id || '');
  for (const pattern of FICTITIOUS_PATTERNS.testIds) {
    if (pattern.test(id)) {
      return { isValid: false, reason: `ID de teste detectado: "${id}"` };
    }
  }

  // Verificar EAN se existir
  if (item.ean) {
    const ean = String(item.ean);
    for (const pattern of FICTITIOUS_PATTERNS.invalidEans) {
      if (pattern.test(ean)) {
        return { isValid: false, reason: `EAN inválido: "${ean}"` };
      }
    }
    
    // EAN deve ter pelo menos 8 dígitos
    if (ean.length < 8 && /^\d+$/.test(ean)) {
      return { isValid: false, reason: `EAN muito curto: "${ean}"` };
    }
  }

  // Verificar imagem placeholder
  if (item.image) {
    const image = String(item.image);
    for (const pattern of FICTITIOUS_PATTERNS.placeholderImages) {
      if (pattern.test(image)) {
        return { isValid: false, reason: 'Imagem de placeholder detectada' };
      }
    }
  }

  // Verificar preço válido
  const price = parseFloat(item.price || 0);
  if (price <= 0 || isNaN(price)) {
    return { isValid: false, reason: 'Preço inválido ou zero' };
  }

  // Verificar quantidade
  const quantity = parseInt(item.quantity || 0);
  if (quantity <= 0 || isNaN(quantity)) {
    return { isValid: false, reason: 'Quantidade inválida' };
  }

  // Verificar se produto tem estoque (se informação disponível)
  if (item.stock !== undefined && item.stock !== null) {
    if (parseInt(item.stock) <= 0) {
      return { isValid: false, reason: 'Produto sem estoque' };
    }
  }

  return { isValid: true, reason: 'Item válido' };
};

/**
 * Limpa carrinho removendo itens fictícios
 * @param {Array} items - Itens do carrinho
 * @returns {Object} { validItems, removedItems, summary }
 */
export const cleanCart = (items) => {
  if (!Array.isArray(items) || items.length === 0) {
    return {
      validItems: [],
      removedItems: [],
      summary: {
        total: 0,
        valid: 0,
        removed: 0,
        reasons: {}
      }
    };
  }

  const validItems = [];
  const removedItems = [];
  const reasons = {};

  items.forEach((item) => {
    const validation = validateCartItem(item);
    
    if (validation.isValid) {
      validItems.push(item);
    } else {
      removedItems.push({
        ...item,
        removalReason: validation.reason
      });
      
      // Contar motivos de remoção
      reasons[validation.reason] = (reasons[validation.reason] || 0) + 1;
    }
  });

  return {
    validItems,
    removedItems,
    summary: {
      total: items.length,
      valid: validItems.length,
      removed: removedItems.length,
      reasons
    }
  };
};

/**
 * Valida e limpa carrinho do localStorage
 * @returns {Object} Resultado da limpeza
 */
export const cleanLocalStorageCart = () => {
  try {
    // Buscar dados do carrinho
    const cartData = localStorage.getItem('cart-storage');
    if (!cartData) {
      return { success: true, validItems: [], removedItems: [], summary: null };
    }

    const parsed = JSON.parse(cartData);
    const items = parsed?.state?.items || [];

    // Limpar items
    const result = cleanCart(items);

    // Atualizar localStorage com items válidos
    if (parsed.state) {
      parsed.state.items = result.validItems;
      localStorage.setItem('cart-storage', JSON.stringify(parsed));
    }

    return {
      success: true,
      ...result
    };
  } catch (error) {
    console.error('❌ Erro ao limpar carrinho do localStorage:', error);
    return {
      success: false,
      error: error.message,
      validItems: [],
      removedItems: [],
      summary: null
    };
  }
};

/**
 * Valida e limpa carrinho do IndexedDB
 * @returns {Promise<Object>} Resultado da limpeza
 */
export const cleanIndexedDBCart = async () => {
  // IndexedDB não é mais usado - usando apenas localStorage
  return {
    success: true,
    removedItems: [],
    validItems: [],
    summary: { removed: 0, valid: 0, details: {} }
  };
};

/**
 * Executa limpeza completa do carrinho (localStorage + IndexedDB)
 * @param {Object} options - Opções de limpeza
 * @returns {Promise<Object>} Resultado consolidado
 */
export const performFullCartCleaning = async (options = {}) => {
  const {
    showNotifications = true,
    detailed = false
  } = options;

  console.log('🧹 Iniciando limpeza automática do carrinho...');

  const results = {
    localStorage: null,
    indexedDB: null,
    totalRemoved: 0,
    totalValid: 0,
    success: true
  };

  try {
    // Limpar localStorage
    results.localStorage = cleanLocalStorageCart();
    
    // Limpar IndexedDB
    results.indexedDB = await cleanIndexedDBCart();

    // Consolidar resultados
    results.totalRemoved = 
      (results.localStorage?.summary?.removed || 0) +
      (results.indexedDB?.summary?.removed || 0);
      
    results.totalValid = 
      (results.localStorage?.summary?.valid || 0) +
      (results.indexedDB?.summary?.valid || 0);

    // Notificações
    if (showNotifications) {
      if (results.totalRemoved > 0) {
        toast.success(
          `🧹 Carrinho limpo! ${results.totalRemoved} ${results.totalRemoved === 1 ? 'item fictício removido' : 'itens fictícios removidos'}.`,
          { duration: 4000 }
        );

        if (detailed) {
          // Mostrar detalhes dos motivos
          const allReasons = {
            ...(results.localStorage?.summary?.reasons || {}),
            ...(results.indexedDB?.summary?.reasons || {})
          };

          if (Object.keys(allReasons).length > 0) {
            console.log('📋 Motivos de remoção:', allReasons);
          }
        }
      } else if (results.totalValid > 0) {
        console.log('✅ Carrinho validado - Todos os itens são legítimos');
      }
    }

    console.log('✅ Limpeza concluída:', {
      removidos: results.totalRemoved,
      válidos: results.totalValid
    });

    return results;
  } catch (error) {
    console.error('❌ Erro durante limpeza do carrinho:', error);
    results.success = false;
    results.error = error.message;

    if (showNotifications) {
      toast.error('Erro ao validar carrinho. Por favor, recarregue a página.');
    }

    return results;
  }
};

/**
 * Valida item antes de adicionar ao carrinho
 * @param {Object} item - Item a ser validado
 * @returns {Object} { canAdd: boolean, reason: string }
 */
export const validateBeforeAdd = (item) => {
  const validation = validateCartItem(item);
  
  if (!validation.isValid) {
    return {
      canAdd: false,
      reason: `Não é possível adicionar: ${validation.reason}`
    };
  }

  return {
    canAdd: true,
    reason: 'Item válido para adicionar ao carrinho'
  };
};

/**
 * Configuração de limpeza automática
 */
export const CART_CLEANING_CONFIG = {
  // Executar limpeza automaticamente ao carregar página
  autoCleanOnLoad: true,
  
  // Executar limpeza periodicamente (em ms)
  periodicCleanInterval: 5 * 60 * 1000, // 5 minutos
  
  // Mostrar notificações de limpeza
  showNotifications: true,
  
  // Modo detalhado (logs no console)
  detailedLogs: process.env.NODE_ENV === 'development'
};

export default {
  validateCartItem,
  cleanCart,
  cleanLocalStorageCart,
  cleanIndexedDBCart,
  performFullCartCleaning,
  validateBeforeAdd,
  CART_CLEANING_CONFIG
};
