import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  SwatchIcon, 
  CpuChipIcon, 
  DevicePhoneMobileIcon,
  ArrowRightIcon 
} from '@heroicons/react/24/outline';

const VariationsShowcase = () => {
  const features = [
    {
      icon: SwatchIcon,
      title: "Múltiplas Cores",
      description: "Escolha entre diferentes cores para cada produto",
      example: "Titânio Natural, Azul, Branco, Preto",
      color: "bg-gradient-to-br from-blue-500 to-purple-600"
    },
    {
      icon: CpuChipIcon,
      title: "Capacidades Variadas",
      description: "Diferentes opções de memória e armazenamento",
      example: "128GB, 256GB, 512GB, 1TB",
      color: "bg-gradient-to-br from-green-500 to-teal-600"
    },
    {
      icon: DevicePhoneMobileIcon,
      title: "Tamanhos Personalizados",
      description: "Do 38 ao 44 para tênis, diversos tamanhos disponíveis",
      example: "38, 39, 40, 41, 42, 43, 44",
      color: "bg-gradient-to-br from-orange-500 to-red-600"
    }
  ];

  return (
    <section className="py-16 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4"
          >
            Produtos com Variações Inteligentes
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto"
          >
            Cada produto oferece múltiplas opções para você encontrar exatamente o que precisa. 
            Preços dinâmicos, controle de estoque individual e experiência personalizada.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300"
            >
              <div className={`w-12 h-12 ${feature.color} rounded-xl flex items-center justify-center mb-4`}>
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-3">
                {feature.description}
              </p>
              <div className="text-sm text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 rounded-lg p-2">
                <span className="font-medium">Exemplo:</span> {feature.example}
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Como Funciona?
              </h3>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-primary-500 text-white rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 mt-0.5">
                    1
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Escolha o produto</p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">Navegue pelos nossos produtos na página inicial</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-primary-500 text-white rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 mt-0.5">
                    2
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Selecione as variações</p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">Clique em "Escolher opções" ou acesse a página do produto</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-primary-500 text-white rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 mt-0.5">
                    3
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Veja as mudanças em tempo real</p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">Preço, imagem e estoque se atualizam automaticamente</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-primary-50 to-secondary-50 dark:from-primary-900/20 dark:to-secondary-900/20 rounded-xl p-6">
              <div className="text-center">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                  Experimente Agora!
                </h4>
                <p className="text-gray-600 dark:text-gray-300 mb-4">
                  Veja os produtos com variações funcionando na prática
                </p>
                <Link
                  to="/demo/variations"
                  className="inline-flex items-center px-6 py-3 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors"
                >
                  Ver Demonstração
                  <ArrowRightIcon className="w-4 h-4 ml-2" />
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default VariationsShowcase;

