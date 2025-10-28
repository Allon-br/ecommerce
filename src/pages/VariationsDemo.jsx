import { motion } from 'framer-motion';
import ProductCard from '@components/catalog/ProductCard';
import useCatalogStore from '@stores/catalogStore';

/**
 * Página de demonstração das variações de produtos
 * Mostra produtos com variações (cor, tamanho, etc.)
 */
const VariationsDemo = () => {
  const { products } = useCatalogStore();
  
  // Filtrar produtos que têm variações
  const productsWithVariations = products.filter(p => p.hasVariations && p.variations?.length > 0);
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-bold text-gray-900 dark:text-white mb-4"
          >
            Produtos com Variações
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto"
          >
            Demonstração do sistema de produtos variáveis implementado. 
            Cada produto pode ter diferentes opções como cor, memória, tamanho, etc.
          </motion.p>
        </div>

        {/* Funcionalidades */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            ✨ Funcionalidades Implementadas
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                🎨 Seletor de Cores
              </h3>
              <p className="text-sm text-blue-800 dark:text-blue-200">
                Interface visual para escolher cores com preview em tempo real
              </p>
            </div>
            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <h3 className="font-semibold text-green-900 dark:text-green-100 mb-2">
                💾 Opções de Memória
              </h3>
              <p className="text-sm text-green-800 dark:text-green-200">
                Diferentes capacidades de armazenamento com preços dinâmicos
              </p>
            </div>
            <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <h3 className="font-semibold text-purple-900 dark:text-purple-100 mb-2">
                👟 Tamanhos
              </h3>
              <p className="text-sm text-purple-800 dark:text-purple-200">
                Seleção de tamanhos para calçados e roupas
              </p>
            </div>
            <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
              <h3 className="font-semibold text-orange-900 dark:text-orange-100 mb-2">
                💰 Preços Dinâmicos
              </h3>
              <p className="text-sm text-orange-800 dark:text-orange-200">
                Preços que mudam automaticamente baseado na variação selecionada
              </p>
            </div>
            <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <h3 className="font-semibold text-red-900 dark:text-red-100 mb-2">
                📦 Controle de Estoque
              </h3>
              <p className="text-sm text-red-800 dark:text-red-200">
                Estoque individual por variação com indicadores visuais
              </p>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">
                🛒 Carrinho Inteligente
              </h3>
              <p className="text-sm text-gray-800 dark:text-gray-200">
                Carrinho que distingue variações como produtos únicos
              </p>
            </div>
          </div>
        </div>

        {/* Grid Layout */}
        <div className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
            Layout Grid (Padrão)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {productsWithVariations.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <ProductCard product={product} layout="grid" />
              </motion.div>
            ))}
          </div>
        </div>

        {/* List Layout */}
        <div className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
            Layout Lista
          </h2>
          <div className="space-y-6">
            {productsWithVariations.map((product, index) => (
              <motion.div
                key={`list-${product.id}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <ProductCard product={product} layout="list" />
              </motion.div>
            ))}
          </div>
        </div>

        {/* Como Testar */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            🧪 Como Testar
          </h2>
          <div className="space-y-4 text-gray-600 dark:text-gray-400">
            <div className="flex items-start space-x-3">
              <span className="flex-shrink-0 w-6 h-6 bg-primary-500 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                1
              </span>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Selecionar Variações</p>
                <p className="text-sm">
                  Nos cards dos produtos, clique em "Escolher opções" para ver e selecionar diferentes variações (cor, memória, tamanho).
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <span className="flex-shrink-0 w-6 h-6 bg-primary-500 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                2
              </span>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Ver Mudanças Dinâmicas</p>
                <p className="text-sm">
                  Observe como o preço, imagem e informações de estoque mudam automaticamente baseado na variação selecionada.
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <span className="flex-shrink-0 w-6 h-6 bg-primary-500 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                3
              </span>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Adicionar ao Carrinho</p>
                <p className="text-sm">
                  Depois de selecionar uma variação, clique no ícone do carrinho para adicionar. 
                  O produto será adicionado com todas as informações da variação específica.
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <span className="flex-shrink-0 w-6 h-6 bg-primary-500 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                4
              </span>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Ver Página do Produto</p>
                <p className="text-sm">
                  Clique no nome do produto para ver a página individual com seletor completo de variações e funcionalidades avançadas.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Exemplos de Produtos */}
        <div className="mt-12 bg-gradient-to-r from-primary-50 to-secondary-50 dark:from-primary-900/20 dark:to-secondary-900/20 rounded-xl p-6">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            📱 Produtos de Exemplo
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-4xl mb-2">📱</div>
              <h3 className="font-semibold text-gray-900 dark:text-white">iPhone 15 Pro</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Variações: Memória (128GB, 256GB, 512GB, 1TB) e Cor (4 opções)
              </p>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-2">💻</div>
              <h3 className="font-semibold text-gray-900 dark:text-white">MacBook Pro 14"</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Variações: Armazenamento (512GB, 1TB, 2TB) e Cor (Prata, Cinza Espacial)
              </p>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-2">👟</div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Nike Air Max 270</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Variações: Tamanho (38-44) e Cor (Preto, Branco, Azul)
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VariationsDemo;

