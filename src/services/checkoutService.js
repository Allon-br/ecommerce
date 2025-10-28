import axios from 'axios';

const API_BASE_URL = 'https://api.allon.cloud/api';
const STORE_CODE = 'htorres';
const API_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZGFwbGljYWNhbyI6IjE5IiwiY2hhdmVfMSI6IjA2YTAzZDQwLWEzMTktMTFmMC1hYWM1LTRiMWMxMGUzYjc2NCIsImNoYXZlXzIiOiJlZjNkM2QwZC05MDU0LTQ2MjAtYWZlNi1lNmZlYjVjY2E0ODAiLCJpYXQiOjE3NTk3OTg4MzJ9.dLvxP4eijVcdSKXEB7xxmNbOw5mSFATte4Bhp-_74_M';

/**
 * CheckoutService
 * 
 * Serviço centralizado para operações de checkout integradas com API Allon
 * 
 * Features:
 * - Busca de endereço por CEP (ViaCEP)
 * - Cálculo de frete
 * - Validação de carrinho
 * - Criação de pedidos
 * - Gestão de endereços de entrega
 */

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'all-token': API_TOKEN
  }
});

/**
 * Buscar endereço por CEP via ViaCEP
 */
export const getAddressByCep = async (cep) => {
  try {
    const cleanCep = cep.replace(/\D/g, '');
    
    if (cleanCep.length !== 8) {
      throw new Error('CEP inválido');
    }

    const response = await axios.get(`https://viacep.com.br/ws/${cleanCep}/json/`);
    
    if (response.data.erro) {
      throw new Error('CEP não encontrado');
    }

    return {
      success: true,
      data: {
        cep: response.data.cep,
        street: response.data.logradouro,
        neighborhood: response.data.bairro,
        city: response.data.localidade,
        state: response.data.uf,
        complement: response.data.complemento
      }
    };
  } catch (error) {
    console.error('❌ Erro ao buscar CEP:', error);
    return {
      success: false,
      error: error.message || 'Erro ao buscar CEP'
    };
  }
};

/**
 * Calcular frete
 * 
 * TODO: Integrar com API real de frete (Correios, Melhor Envio, etc.)
 * Por enquanto, retorna valores simulados
 */
export const calculateShipping = async (cep, items) => {
  try {
    const cleanCep = cep.replace(/\D/g, '');
    
    // Simular cálculo baseado em peso/volume
    const totalWeight = items.reduce((sum, item) => {
      // Para produtos mensuráveis, usar baseQuantity
      if (item.isMeasurable && item.measurableData) {
        return sum + item.measurableData.baseQuantity;
      }
      return sum + (item.quantity || 1);
    }, 0);

    // Simular diferentes opções de frete
    const shippingOptions = [
      {
        id: 'pac',
        name: 'PAC',
        provider: 'Correios',
        price: totalWeight * 2.5 + 10,
        deliveryDays: 10,
        description: 'Entrega econômica'
      },
      {
        id: 'sedex',
        name: 'SEDEX',
        provider: 'Correios',
        price: totalWeight * 4.5 + 20,
        deliveryDays: 5,
        description: 'Entrega rápida'
      }
    ];

    // Frete grátis para CEPs locais (simulação)
    if (cleanCep.startsWith('01') || cleanCep.startsWith('02')) {
      shippingOptions.push({
        id: 'free',
        name: 'Frete Grátis',
        provider: 'Retirada Local',
        price: 0,
        deliveryDays: 3,
        description: 'Disponível para sua região'
      });
    }

    return {
      success: true,
      data: {
        options: shippingOptions,
        cep: cleanCep
      }
    };
  } catch (error) {
    console.error('❌ Erro ao calcular frete:', error);
    return {
      success: false,
      error: error.message || 'Erro ao calcular frete'
    };
  }
};

/**
 * Validar carrinho antes do checkout
 */
export const validateCart = async (cartItems) => {
  try {
    const validationResults = [];

    for (const item of cartItems) {
      // Buscar produto atualizado da API
      const response = await api.get('/store/product', {
        params: {
          store_code: STORE_CODE,
          idproduto: item.idproduto || item.id
        }
      });

      if (response.data.success && response.data.data?.length > 0) {
        const apiProduct = response.data.data[0];
        
        // Validar estoque
        const availableStock = apiProduct.quantidade || 0;
        const requestedQty = item.isMeasurable 
          ? item.measurableData.baseQuantity 
          : item.quantity;

        const isValid = availableStock >= requestedQty;
        const stockChanged = availableStock !== item.stock;

        // Validar preço
        const currentPrice = parseFloat(apiProduct.vlrpromocaoecommerce || apiProduct.vlrvendaecommerce || apiProduct.vlrvenda || 0);
        const priceChanged = Math.abs(currentPrice - item.price) > 0.01;

        validationResults.push({
          itemId: item.id,
          isValid,
          stockChanged,
          priceChanged,
          currentStock: availableStock,
          currentPrice,
          previousStock: item.stock,
          previousPrice: item.price,
          message: !isValid 
            ? 'Estoque insuficiente' 
            : stockChanged 
            ? 'Estoque atualizado' 
            : priceChanged 
            ? 'Preço atualizado' 
            : 'OK'
        });
      } else {
        validationResults.push({
          itemId: item.id,
          isValid: false,
          message: 'Produto não encontrado'
        });
      }
    }

    const allValid = validationResults.every(r => r.isValid);
    const hasChanges = validationResults.some(r => r.stockChanged || r.priceChanged);

    return {
      success: true,
      data: {
        isValid: allValid,
        hasChanges,
        results: validationResults
      }
    };
  } catch (error) {
    console.error('❌ Erro ao validar carrinho:', error);
    return {
      success: false,
      error: error.message || 'Erro ao validar carrinho'
    };
  }
};

/**
 * Criar pedido na API Allon
 * 
 * TODO: Adaptar ao endpoint real de criação de pedidos
 * Verificar documentação da API para estrutura correta
 */
export const createOrder = async (orderData) => {
  try {
    const {
      cartItems,
      shippingAddress,
      shippingMethod,
      paymentMethod,
      customerData
    } = orderData;

    // Calcular totais
    const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shippingCost = shippingMethod.price || 0;
    const total = subtotal + shippingCost;

    // Estrutura do pedido (adaptar conforme API Allon)
    const order = {
      store_code: STORE_CODE,
      customer: {
        name: customerData.name,
        email: customerData.email,
        phone: customerData.phone,
        document: customerData.document
      },
      shipping: {
        street: shippingAddress.street,
        number: shippingAddress.number,
        complement: shippingAddress.complement,
        neighborhood: shippingAddress.neighborhood,
        city: shippingAddress.city,
        state: shippingAddress.state,
        zipcode: shippingAddress.cep,
        method: shippingMethod.name,
        cost: shippingCost
      },
      payment: {
        method: paymentMethod.type,
        installments: paymentMethod.installments || 1
      },
      items: cartItems.map(item => ({
        idproduto: item.idproduto || item.id,
        idvariacaoproduto: item.idvariacaoproduto,
        name: item.name,
        quantity: item.isMeasurable ? item.measurableData.baseQuantity : item.quantity,
        unit_price: item.price,
        total_price: item.price * item.quantity,
        ...(item.isMeasurable && {
          measurable: {
            quantity: item.measurableData.quantity,
            unit: item.measurableData.unit,
            display: item.measurableData.displayText
          }
        }),
        ...(item.variations && { variations: item.variations })
      })),
      totals: {
        subtotal,
        shipping: shippingCost,
        discount: 0,
        total
      },
      created_at: new Date().toISOString()
    };

    // TODO: Descomentar quando endpoint estiver disponível
    // const response = await api.post('/store/order', order);
    // return response.data;

    // Simulação de resposta
    console.log('📦 Pedido criado (simulação):', order);
    
    return {
      success: true,
      data: {
        orderId: `ORD-${Date.now()}`,
        orderNumber: Math.floor(100000 + Math.random() * 900000),
        status: 'pending',
        total,
        estimatedDelivery: new Date(Date.now() + shippingMethod.deliveryDays * 24 * 60 * 60 * 1000),
        order
      }
    };
  } catch (error) {
    console.error('❌ Erro ao criar pedido:', error);
    return {
      success: false,
      error: error.message || 'Erro ao criar pedido'
    };
  }
};

/**
 * Buscar pedidos do usuário
 */
export const getUserOrders = async (userId) => {
  try {
    // TODO: Implementar quando endpoint estiver disponível
    // const response = await api.get('/store/orders', {
    //   params: { store_code: STORE_CODE, user_id: userId }
    // });

    // Retornar pedidos do localStorage por enquanto
    const orders = JSON.parse(localStorage.getItem('user_orders') || '[]');
    
    return {
      success: true,
      data: orders
    };
  } catch (error) {
    console.error('❌ Erro ao buscar pedidos:', error);
    return {
      success: false,
      error: error.message || 'Erro ao buscar pedidos'
    };
  }
};

/**
 * Salvar pedido localmente (fallback)
 */
export const saveOrderLocally = (order) => {
  try {
    const orders = JSON.parse(localStorage.getItem('user_orders') || '[]');
    orders.unshift(order);
    
    // Manter apenas últimos 20 pedidos
    if (orders.length > 20) {
      orders.splice(20);
    }
    
    localStorage.setItem('user_orders', JSON.stringify(orders));
    return true;
  } catch (error) {
    console.error('❌ Erro ao salvar pedido localmente:', error);
    return false;
  }
};

/**
 * Limpar dados de checkout
 */
export const clearCheckoutData = () => {
  try {
    sessionStorage.removeItem('checkout_address');
    sessionStorage.removeItem('checkout_shipping');
    sessionStorage.removeItem('checkout_payment');
    return true;
  } catch (error) {
    console.error('❌ Erro ao limpar dados de checkout:', error);
    return false;
  }
};

export default {
  getAddressByCep,
  calculateShipping,
  validateCart,
  createOrder,
  getUserOrders,
  saveOrderLocally,
  clearCheckoutData
};
