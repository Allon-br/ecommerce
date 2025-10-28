/**
 * Product Image Service
 * 
 * Serviço simples para imagens de produtos
 * 
 * FONTES DE IMAGENS:
 * 1. API Allon (imagens internas do produto)
 * 2. Placeholder personalizados (DiceBear)
 */

// Cache de imagens em memória
const imageCache = new Map();
const CACHE_DURATION = 3600000; // 1 hora

/**
 * Gera placeholder personalizado usando DiceBear
 */
function generatePlaceholder(productName, options = {}) {
  const name = productName || 'Produto';
  
  // Cores baseadas no hash do nome
  const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const hue = hash % 360;
  
  // Gerar URL de placeholder com DiceBear (Avatar gerado por código)
  const placeholderUrl = `https://api.dicebear.com/7.x/shapes/svg?seed=${encodeURIComponent(name)}&backgroundColor=${hue.toString(16).padStart(6, '0')}`;
  
  return {
    url: placeholderUrl,
    thumbnail: placeholderUrl,
    alt: `Imagem placeholder para ${name}`,
    isPlaceholder: true
  };
}

/**
 * Busca imagem do produto (somente placeholder quando não há imagem Allon)
 */
async function fetchProductImage(productName, options = {}) {
  if (!productName) {
    return generatePlaceholder('Produto');
  }
  
  // Verificar cache
  const cacheKey = `${productName}_${JSON.stringify(options)}`;
  if (imageCache.has(cacheKey)) {
    const cached = imageCache.get(cacheKey);
    if (Date.now() - cached.timestamp < CACHE_DURATION) {
      return cached.data;
    }
    imageCache.delete(cacheKey);
  }
  
  // Gerar placeholder
  const result = generatePlaceholder(productName);
  
  // Cachear resultado
  imageCache.set(cacheKey, {
    data: result,
    timestamp: Date.now()
  });
  
  return result;
}

/**
 * Busca imagem da API Allon (prioridade máxima)
 */
async function fetchAllonProductImage(product) {
  // 1. Verificar se tem imagem interna
  if (product.imageminterna || product.ecommerce?.hasInternalImage) {
    const allonImageUrl = `https://api.allon.cloud/api/store/product/image/${product.idproduto || product.id}`;
    
    // Verificar se imagem existe
    try {
      const response = await fetch(allonImageUrl, { method: 'HEAD' });
      if (response.ok) {
        return {
          url: allonImageUrl,
          thumbnail: allonImageUrl,
          alt: product.name || product.nome,
          source: 'allon'
        };
      }
    } catch (error) {
      console.warn('Allon image not accessible:', error);
    }
  }
  
  // 2. Fallback: buscar em APIs gratuitas
  return fetchProductImage(product.name || product.nome, {
    category: product.category?.name || product.categoria,
    brand: product.brand || product.nomemarca
  });
}

/**
 * Pré-carrega imagens em lote
 */
async function preloadProductImages(products, options = {}) {
  const limit = options.limit || 10;
  const batch = products.slice(0, limit);
  
  const promises = batch.map(product => 
    fetchAllonProductImage(product).catch(err => {
      console.warn(`Failed to load image for ${product.name}:`, err);
      return generatePlaceholder(product.name);
    })
  );
  
  return Promise.all(promises);
}

/**
 * Limpa cache de imagens
 */
function clearImageCache() {
  imageCache.clear();
}

/**
 * Componente React para imagem de produto com fallback automático
 */
export { default as ProductImage } from '@/components/ui/ProductImage';

// Exportar todas as funções como named exports e default export
export {
  fetchProductImage,
  fetchAllonProductImage,
  preloadProductImages,
  clearImageCache,
  generatePlaceholder
};

export default {
  fetchProductImage,
  fetchAllonProductImage,
  preloadProductImages,
  clearImageCache,
  generatePlaceholder
};
