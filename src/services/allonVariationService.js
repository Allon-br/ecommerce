/**
 * Allon Variation Service
 * Processa e gerencia variações de produtos da API Allon
 */

import api from '@/config/api';

/**
 * Extrai e normaliza todos os atributos de variação de um produto
 * @param {Object} product - Produto da API Allon
 * @returns {Object} Estrutura normalizada de variações
 */
export const extractVariationAttributes = (product) => {
  if (!product || !product.variacao || !Array.isArray(product.variacao)) {
    return {
      hasVariations: false,
      attributes: {},
      variations: [],
      attributeTypes: []
    };
  }

  const attributeMap = new Map();
  const variations = [];

  // Processar cada variação
  product.variacao.forEach((variation) => {
    const normalizedVariation = {
      id: variation.idvariacaoproduto,
      ean: variation.ean,
      name: variation.nome,
      description: variation.descricao,
      price: parseFloat(variation.vlrvenda || variation.vlrvendaecommerce || 0),
      originalPrice: parseFloat(variation.vlrvenda || 0),
      discountPrice: parseFloat(variation.vlrdesconto || variation.vlrdescontoecommerce || 0),
      promoPrice: parseFloat(variation.vlrpromocao || variation.vlrpromocaoecommerce || 0),
      stock: parseInt(variation.quantidade || 0),
      minQuantity: parseInt(variation.qtdminima || 0),
      isActive: variation.ativo === true,
      isAvailableForEcommerce: variation.ecommerce === true && !variation.ignoraecommerce,
      attributes: {},
      images: [],
      brand: variation.nomemarca,
      category: variation.categoria
    };

    // Processar características (atributos)
    if (variation.caracteristicas && Array.isArray(variation.caracteristicas)) {
      variation.caracteristicas.forEach((caracteristica) => {
        const attrType = normalizeAttributeType(caracteristica.propriedade);
        const attrValue = caracteristica.atributo;
        const attrColor = caracteristica.cor;

        // Adicionar ao mapa de atributos
        if (!attributeMap.has(attrType)) {
          attributeMap.set(attrType, {
            type: attrType,
            label: getAttributeLabel(attrType),
            displayType: getDisplayType(attrType),
            options: new Map()
          });
        }

        const attrGroup = attributeMap.get(attrType);
        if (!attrGroup.options.has(attrValue)) {
          attrGroup.options.set(attrValue, {
            value: attrValue,
            label: capitalizeFirst(attrValue),
            color: attrColor,
            variations: []
          });
        }

        // Adicionar variação a este atributo
        attrGroup.options.get(attrValue).variations.push(normalizedVariation.id);

        // Adicionar atributo à variação
        normalizedVariation.attributes[attrType] = {
          value: attrValue,
          label: capitalizeFirst(attrValue),
          color: attrColor
        };
      });
    }

    variations.push(normalizedVariation);
  });

  // Converter mapa para array
  const attributes = {};
  const attributeTypes = [];

  attributeMap.forEach((attrGroup, type) => {
    attributes[type] = {
      type: attrGroup.type,
      label: attrGroup.label,
      displayType: attrGroup.displayType,
      options: Array.from(attrGroup.options.values())
    };
    attributeTypes.push(type);
  });

  return {
    hasVariations: variations.length > 0,
    attributes,
    variations,
    attributeTypes,
    totalVariations: variations.length,
    availableVariations: variations.filter(v => v.stock > 0).length,
    outOfStockVariations: variations.filter(v => v.stock === 0).length
  };
};

/**
 * Normaliza o tipo de atributo (COR, TAMANHO, etc)
 */
const normalizeAttributeType = (type) => {
  if (!type) return 'other';
  
  const normalized = type.toUpperCase().trim();
  
  const typeMap = {
    'COR': 'color',
    'COLOR': 'color',
    'TAMANHO': 'size',
    'SIZE': 'size',
    'MODELO': 'model',
    'MODEL': 'model',
    'VOLTAGEM': 'voltage',
    'VOLTAGE': 'voltage',
    'CAPACIDADE': 'capacity',
    'CAPACITY': 'capacity',
    'MEMÓRIA': 'memory',
    'MEMORIA': 'memory',
    'MEMORY': 'memory',
    'ARMAZENAMENTO': 'storage',
    'STORAGE': 'storage'
  };

  return typeMap[normalized] || normalized.toLowerCase();
};

/**
 * Retorna o label humanizado para cada tipo de atributo
 */
const getAttributeLabel = (type) => {
  const labels = {
    'color': 'Cor',
    'size': 'Tamanho',
    'model': 'Modelo',
    'voltage': 'Voltagem',
    'capacity': 'Capacidade',
    'memory': 'Memória',
    'storage': 'Armazenamento'
  };

  return labels[type] || capitalizeFirst(type);
};

/**
 * Define o tipo de display para cada atributo
 */
const getDisplayType = (type) => {
  if (type === 'color') return 'color';
  if (type === 'size') return 'button';
  return 'button';
};

/**
 * Capitaliza primeira letra
 */
const capitalizeFirst = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

/**
 * Encontra variação por atributos selecionados
 */
export const findVariationByAttributes = (variationData, selectedAttributes) => {
  if (!variationData.variations || !selectedAttributes) return null;

  return variationData.variations.find(variation => {
    return Object.keys(selectedAttributes).every(attrType => {
      return variation.attributes[attrType]?.value === selectedAttributes[attrType];
    });
  });
};

/**
 * Verifica se combinação de atributos existe
 */
export const variationExistsForAttributes = (variationData, attrType, attrValue, currentSelection) => {
  if (!variationData.variations) return false;

  const testSelection = { ...currentSelection, [attrType]: attrValue };

  return variationData.variations.some(variation => {
    return Object.keys(testSelection).every(type => {
      const expected = testSelection[type];
      const actual = variation.attributes[type]?.value;
      return actual === expected;
    });
  });
};

/**
 * Verifica se há estoque para combinação de atributos
 */
export const hasStockForAttributes = (variationData, attrType, attrValue, currentSelection) => {
  if (!variationData.variations) return false;

  const testSelection = { ...currentSelection, [attrType]: attrValue };

  const matchingVariations = variationData.variations.filter(variation => {
    return Object.keys(testSelection).every(type => {
      const expected = testSelection[type];
      const actual = variation.attributes[type]?.value;
      return actual === expected;
    });
  });

  return matchingVariations.some(v => v.stock > 0);
};

/**
 * Busca imagens específicas para uma variação
 * (Implementação futura com endpoint de imagens)
 */
export const getVariationImages = async (variationId, productId) => {
  try {
    // TODO: Implementar quando endpoint de imagens estiver disponível
    // const response = await api.get(`/store/product/${productId}/variation/${variationId}/images`);
    // return response.data;
    return [];
  } catch (error) {
    console.error('Erro ao buscar imagens da variação:', error);
    return [];
  }
};

/**
 * Cadastra usuário na lista de espera de uma variação
 */
export const addToWaitlist = async (variationId, customerData) => {
  try {
    // Validação local
    if (!customerData.email) {
      return {
        success: false,
        error: 'E-mail é obrigatório'
      };
    }

    // Armazenar localmente até ter endpoint real
    const waitlistKey = `waitlist_${variationId}`;
    const existingWaitlist = JSON.parse(localStorage.getItem(waitlistKey) || '[]');

    // Verificar se já está na lista
    const alreadyExists = existingWaitlist.some(
      item => item.email.toLowerCase() === customerData.email.toLowerCase()
    );

    if (alreadyExists) {
      return {
        success: false,
        error: 'Este e-mail já está cadastrado na lista de espera'
      };
    }

    // Adicionar à lista
    existingWaitlist.push({
      ...customerData,
      registeredAt: new Date().toISOString(),
      variationId,
      notified: false
    });

    localStorage.setItem(waitlistKey, JSON.stringify(existingWaitlist));

    // TODO: Implementar chamada real à API quando endpoint estiver disponível
    // await api.post('/store/product/variation/waitlist', {
    //   idvariacaoproduto: variationId,
    //   email: customerData.email,
    //   nome: customerData.name,
    //   telefone: customerData.phone
    // });

    return {
      success: true,
      message: 'Cadastrado com sucesso! Você será notificado quando o produto estiver disponível.'
    };
  } catch (error) {
    console.error('Erro ao cadastrar na lista de espera:', error);
    return {
      success: false,
      error: 'Erro ao cadastrar na lista de espera. Tente novamente.'
    };
  }
};

/**
 * Obtém lista de espera de uma variação
 */
export const getWaitlist = (variationId) => {
  try {
    const waitlistKey = `waitlist_${variationId}`;
    return JSON.parse(localStorage.getItem(waitlistKey) || '[]');
  } catch (error) {
    console.error('Erro ao buscar lista de espera:', error);
    return [];
  }
};

/**
 * Verifica se usuário está na lista de espera
 */
export const isInWaitlist = (variationId, email) => {
  try {
    const waitlist = getWaitlist(variationId);
    return waitlist.some(
      item => item.email.toLowerCase() === email.toLowerCase()
    );
  } catch (error) {
    return false;
  }
};

/**
 * Calcula o melhor preço de uma variação
 */
export const getBestPrice = (variation) => {
  if (!variation) return 0;

  const prices = [
    variation.promoPrice,
    variation.discountPrice,
    variation.price
  ].filter(p => p > 0);

  return Math.min(...prices);
};

/**
 * Verifica se variação tem desconto
 */
export const hasDiscount = (variation) => {
  if (!variation) return false;
  const bestPrice = getBestPrice(variation);
  return bestPrice < variation.originalPrice;
};

/**
 * Calcula percentual de desconto
 */
export const getDiscountPercentage = (variation) => {
  if (!variation || !hasDiscount(variation)) return 0;
  
  const bestPrice = getBestPrice(variation);
  return Math.round(((variation.originalPrice - bestPrice) / variation.originalPrice) * 100);
};

export default {
  extractVariationAttributes,
  findVariationByAttributes,
  variationExistsForAttributes,
  hasStockForAttributes,
  getVariationImages,
  addToWaitlist,
  getWaitlist,
  isInWaitlist,
  getBestPrice,
  hasDiscount,
  getDiscountPercentage
};
