/**
 * Allon Product Service
 * Serviço completo para processamento de produtos e variações da API Allon
 * 
 * Características:
 * - Extração inteligente de atributos
 * - Mapeamento automático de tipos (cor, tamanho, voltagem, etc)
 * - Detecção de códigos hexadecimais de cores
 * - Associação de imagens por variação
 * - Cálculo de preços (promocional, desconto, regular)
 * - Gerenciamento de estoque
 */

import axios from 'axios';
import { ALLON_CONFIG, ALLON_HEADERS } from '@/config/api';

/**
 * Mapa de cores para conversão de nomes em hexadecimal
 */
const COLOR_HEX_MAP = {
  // Português
  'preto': '#000000',
  'branco': '#FFFFFF',
  'vermelho': '#FF0000',
  'azul': '#0000FF',
  'verde': '#00FF00',
  'amarelo': '#FFFF00',
  'roxo': '#800080',
  'violeta': '#8B00FF',
  'rosa': '#FFC0CB',
  'cinza': '#808080',
  'dourado': '#FFD700',
  'prata': '#C0C0C0',
  'laranja': '#FFA500',
  'marrom': '#8B4513',
  'bege': '#F5F5DC',
  'creme': '#FFFDD0',
  'turquesa': '#40E0D0',
  'coral': '#FF7F50',
  'vinho': '#800020',
  'bordô': '#800020',
  
  // Inglês
  'black': '#000000',
  'white': '#FFFFFF',
  'red': '#FF0000',
  'blue': '#0000FF',
  'green': '#00FF00',
  'yellow': '#FFFF00',
  'purple': '#800080',
  'pink': '#FFC0CB',
  'gray': '#808080',
  'grey': '#808080',
  'gold': '#FFD700',
  'silver': '#C0C0C0',
  'orange': '#FFA500',
  'brown': '#8B4513',
  'beige': '#F5F5DC',
  'cream': '#FFFDD0',
  'turquoise': '#40E0D0',
  'coral': '#FF7F50',
  
  // Variações específicas de marcas
  'space gray': '#535150',
  'midnight green': '#004953',
  'pacific blue': '#4A90E2',
  'graphite': '#383838',
  'sierra blue': '#9BB7D4',
  'alpine green': '#576856',
  'starlight': '#FAF6F2',
  'midnight': '#1E1E1E',
  'product red': '#E50000',
};

/**
 * Mapa de normalização de tipos de atributos
 */
const ATTRIBUTE_TYPE_MAP = {
  // Cor
  'cor': 'color',
  'color': 'color',
  'colour': 'color',
  'color de la unidad': 'color',
  
  // Tamanho
  'tamanho': 'size',
  'size': 'size',
  'talla': 'size',
  
  // Voltagem
  'voltagem': 'voltage',
  'voltage': 'voltage',
  'tensão': 'voltage',
  'volts': 'voltage',
  'v': 'voltage',
  
  // Capacidade/Armazenamento
  'capacidade': 'capacity',
  'capacity': 'capacity',
  'armazenamento': 'storage',
  'storage': 'storage',
  'memoria': 'memory',
  'memory': 'memory',
  'gb': 'storage',
  'tb': 'storage',
  
  // Modelo
  'modelo': 'model',
  'model': 'model',
  
  // Potência
  'potencia': 'power',
  'potência': 'power',
  'power': 'power',
  'watts': 'power',
  'w': 'power',
  
  // Material
  'material': 'material',
  
  // Peso
  'peso': 'weight',
  'weight': 'weight',
  
  // Sabor (para alimentos)
  'sabor': 'flavor',
  'flavor': 'flavor',
  
  // Genérico
  'atributo': 'attribute',
  'propriedade': 'property',
};

/**
 * Normaliza tipo de atributo
 */
export function normalizeAttributeType(type) {
  if (!type) return 'attribute';
  
  const normalized = type.toString().toLowerCase().trim();
  return ATTRIBUTE_TYPE_MAP[normalized] || normalized;
}

/**
 * Extrai código hexadecimal de cor
 * Prioriza: campo 'cor' da API > nome da cor > fallback cinza
 */
export function extractColorHex(colorName, apiColorField = null) {
  // 1. Verificar se API já fornece hex
  if (apiColorField && /^#[0-9A-F]{6}$/i.test(apiColorField)) {
    return apiColorField.toUpperCase();
  }
  
  // 2. Verificar mapa de cores
  const normalized = colorName?.toLowerCase().trim();
  if (COLOR_HEX_MAP[normalized]) {
    return COLOR_HEX_MAP[normalized];
  }
  
  // 3. Verificar se o próprio nome já é hex
  if (/^#[0-9A-F]{6}$/i.test(colorName)) {
    return colorName.toUpperCase();
  }
  
  // 4. Fallback: cinza neutro
  return '#6B7280';
}

/**
 * Detecta se um atributo é de cor baseado no nome da propriedade
 */
export function isColorAttribute(propertyName) {
  const normalized = propertyName?.toLowerCase().trim();
  return normalized === 'cor' || normalized === 'color' || normalized === 'colour';
}

/**
 * Extrai e normaliza todos os atributos de uma característica
 */
export function extractAttributes(caracteristicas) {
  if (!Array.isArray(caracteristicas)) return [];
  
  const attributeMap = new Map();
  
  caracteristicas.forEach(attr => {
    const type = normalizeAttributeType(attr.propriedade);
    const value = attr.atributo?.toString().trim();
    
    if (!value) return;
    
    // Criar objeto de atributo
    const attributeObj = {
      type,
      value,
      originalType: attr.propriedade,
      displayName: attr.propriedade
    };
    
    // Se for cor, adicionar hex
    if (isColorAttribute(attr.propriedade)) {
      attributeObj.hex = extractColorHex(value, attr.cor);
      attributeObj.isColor = true;
    }
    
    // Adicionar ao mapa (evita duplicatas)
    const key = `${type}_${value}`;
    if (!attributeMap.has(key)) {
      attributeMap.set(key, attributeObj);
    }
  });
  
  return Array.from(attributeMap.values());
}

/**
 * Calcula melhor preço de uma variação
 * Prioridade: preço promocional > preço com desconto > preço regular
 */
export function calculateBestPrice(variation) {
  const prices = {
    regular: parseFloat(variation.valor || variation.vlrvendaecommerce || 0),
    promotional: parseFloat(variation.promocao || variation.vlrpromocaoecommerce || 0),
    discount: parseFloat(variation.desconto || variation.vlrdescontoecommerce || 0),
  };
  
  // Determinar melhor preço
  let bestPrice = prices.regular;
  let priceType = 'regular';
  
  if (prices.promotional > 0 && prices.promotional < bestPrice) {
    bestPrice = prices.promotional;
    priceType = 'promotional';
  }
  
  if (prices.discount > 0 && prices.discount < bestPrice) {
    bestPrice = prices.discount;
    priceType = 'discount';
  }
  
  // Calcular desconto percentual
  let discountPercentage = 0;
  if (bestPrice < prices.regular && prices.regular > 0) {
    discountPercentage = Math.round(((prices.regular - bestPrice) / prices.regular) * 100);
  }
  
  return {
    current: bestPrice,
    regular: prices.regular,
    promotional: prices.promotional,
    discount: prices.discount,
    type: priceType,
    hasDiscount: discountPercentage > 0,
    discountPercentage,
    savings: prices.regular - bestPrice
  };
}

/**
 * Processa uma variação individual
 */
export function processVariation(variation, parentProduct = null) {
  const attributes = extractAttributes(variation.caracteristicas);
  
  // Criar objeto de variação normalizado
  const processed = {
    // IDs
    id: variation.idvariacaoproduto,
    ean: variation.ean,
    parentId: variation.idprodutopai,
    
    // Informações básicas
    name: variation.nome,
    description: variation.descricao,
    brand: variation.nomemarca,
    
    // Categoria
    category: {
      id: variation.idprodutocategoria,
      name: variation.categoria,
      level1: {
        id: variation.idprodutocategorian1,
        name: variation.categorian1
      },
      level2: {
        id: variation.idprodutocategorian2,
        name: variation.categorian2
      },
      level3: {
        id: variation.idprodutocategorian3,
        name: variation.categorian3 || null
      }
    },
    
    // Preços
    pricing: calculateBestPrice(variation),
    
    // Estoque
    stock: {
      quantity: parseInt(variation.quantidade || 0),
      minQuantity: parseInt(variation.qtdminima || 0),
      available: parseInt(variation.quantidade || 0) > 0,
      status: parseInt(variation.quantidade || 0) > 0 
        ? parseInt(variation.quantidade || 0) > 10 
          ? 'available' 
          : 'low'
        : 'out_of_stock'
    },
    
    // Atributos
    attributes,
    attributesMap: attributes.reduce((acc, attr) => {
      acc[attr.type] = attr;
      return acc;
    }, {}),
    
    // Configurações
    isVariable: variation.variavel === true,
    isComposite: variation.composto === true,
    increment: parseFloat(variation.incrementovariavel || 1),
    minIncrement: parseFloat(variation.incremento_minimo || 0),
    
    // Dimensões e peso
    dimensions: {
      width: parseFloat(variation.largura || 0),
      height: parseFloat(variation.altura || 0),
      length: parseFloat(variation.comprimento || 0),
      weight: parseFloat(variation.peso || 0)
    },
    
    // E-commerce
    ecommerce: {
      enabled: variation.ecommerce === true,
      active: variation.ativo !== false,
      ignore: variation.ignoraecommerce === true,
      hasInternalImage: variation.imageminterna === true
    },
    
    // Status
    isValid: variation.valido !== false,
    soldCount: parseInt(variation.vendidos || 0),
    
    // Original (para referência)
    _original: variation
  };
  
  return processed;
}

/**
 * Agrupa variações por tipo de atributo
 */
export function groupVariationsByAttribute(variations, attributeType = 'color') {
  const grouped = new Map();
  
  variations.forEach(variation => {
    const attr = variation.attributesMap[attributeType];
    if (attr) {
      const key = attr.value;
      if (!grouped.has(key)) {
        grouped.set(key, []);
      }
      grouped.get(key).push(variation);
    }
  });
  
  return grouped;
}

/**
 * Extrai todas as opções únicas de um tipo de atributo
 */
export function extractAttributeOptions(variations, attributeType = 'color') {
  const optionsMap = new Map();
  
  variations.forEach(variation => {
    const attr = variation.attributesMap[attributeType];
    if (attr) {
      optionsMap.set(attr.value, attr);
    }
  });
  
  return Array.from(optionsMap.values());
}

/**
 * Processa produto completo da API Allon
 */
export function processAllonProduct(apiResponse) {
  // API retorna array, pegar primeiro item
  const products = Array.isArray(apiResponse) ? apiResponse : [apiResponse];
  if (!products || products.length === 0) {
    return null;
  }
  
  const mainProduct = products[0];
  
  // Processar produto principal
  const processed = {
    // IDs
    id: mainProduct.idprodutopai || mainProduct.idproduto,
    variationId: mainProduct.idvariacaoproduto,
    
    // Informações básicas
    name: mainProduct.nome,
    description: mainProduct.descricao,
    brand: mainProduct.nomemarca,
    brandId: mainProduct.idmarca,
    
    // Categoria
    category: {
      id: mainProduct.idprodutocategoria,
      name: mainProduct.categoria,
      level1: {
        id: mainProduct.idprodutocategorian1,
        name: mainProduct.categorian1
      },
      level2: {
        id: mainProduct.idprodutocategorian2,
        name: mainProduct.categorian2
      }
    },
    
    // Atributos do produto principal
    mainAttributes: extractAttributes(mainProduct.caracteristicas),
    
    // Processar variações
    variations: [],
    variationsMap: new Map(),
    
    // Análise de atributos disponíveis
    availableAttributeTypes: new Set(),
    attributeOptions: {},
    
    // Estatísticas
    stats: {
      totalVariations: 0,
      inStock: 0,
      outOfStock: 0,
      lowestPrice: Infinity,
      highestPrice: 0
    }
  };
  
  // Processar array de variações
  if (Array.isArray(mainProduct.variacao)) {
    mainProduct.variacao.forEach(varData => {
      const variation = processVariation(varData, mainProduct);
      
      processed.variations.push(variation);
      processed.variationsMap.set(variation.id, variation);
      
      // Coletar tipos de atributos
      variation.attributes.forEach(attr => {
        processed.availableAttributeTypes.add(attr.type);
      });
      
      // Atualizar estatísticas
      if (variation.stock.available) {
        processed.stats.inStock++;
      } else {
        processed.stats.outOfStock++;
      }
      
      if (variation.pricing.current < processed.stats.lowestPrice) {
        processed.stats.lowestPrice = variation.pricing.current;
      }
      if (variation.pricing.current > processed.stats.highestPrice) {
        processed.stats.highestPrice = variation.pricing.current;
      }
    });
  }
  
  processed.stats.totalVariations = processed.variations.length;
  
  // Extrair opções por tipo de atributo
  processed.availableAttributeTypes.forEach(type => {
    processed.attributeOptions[type] = extractAttributeOptions(processed.variations, type);
  });
  
  // Conversão para array
  processed.availableAttributeTypes = Array.from(processed.availableAttributeTypes);
  
  return processed;
}

/**
 * Busca produto por ID na API Allon
 */
export async function fetchProductById(productId) {
  try {
    const response = await axios.get(
      `${ALLON_CONFIG.baseURL}/store/product`,
      {
        params: {
          store_code: ALLON_CONFIG.storeCode,
          idproduto: productId
        },
        headers: ALLON_HEADERS
      }
    );
    
    return {
      success: true,
      data: processAllonProduct(response.data)
    };
  } catch (error) {
    console.error('Erro ao buscar produto:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Encontra variação por atributos selecionados
 */
export function findVariationByAttributes(processedProduct, selectedAttributes) {
  return processedProduct.variations.find(variation => {
    return Object.entries(selectedAttributes).every(([type, value]) => {
      const attr = variation.attributesMap[type];
      return attr && attr.value === value;
    });
  });
}

/**
 * Verifica se existe variação para combinação de atributos
 */
export function hasVariationForAttributes(processedProduct, attributeType, attributeValue, currentSelection = {}) {
  const testSelection = {
    ...currentSelection,
    [attributeType]: attributeValue
  };
  
  return processedProduct.variations.some(variation => {
    return Object.entries(testSelection).every(([type, value]) => {
      const attr = variation.attributesMap[type];
      return attr && attr.value === value;
    });
  });
}

/**
 * Verifica se há estoque para combinação de atributos
 */
export function hasStockForAttributes(processedProduct, attributeType, attributeValue, currentSelection = {}) {
  const testSelection = {
    ...currentSelection,
    [attributeType]: attributeValue
  };
  
  return processedProduct.variations.some(variation => {
    const matchesAttributes = Object.entries(testSelection).every(([type, value]) => {
      const attr = variation.attributesMap[type];
      return attr && attr.value === value;
    });
    
    return matchesAttributes && variation.stock.available;
  });
}

export default {
  processAllonProduct,
  fetchProductById,
  processVariation,
  extractAttributes,
  calculateBestPrice,
  normalizeAttributeType,
  extractColorHex,
  isColorAttribute,
  groupVariationsByAttribute,
  extractAttributeOptions,
  findVariationByAttributes,
  hasVariationForAttributes,
  hasStockForAttributes
};
