import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HomeIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';

const NotFoundPage = () => {
  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-900 flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* 404 Number */}
          <div className="mb-8">
            <h1 className="text-9xl font-bold text-primary-600 dark:text-primary-400 leading-none">
              404
            </h1>
            <div className="w-24 h-1 bg-primary-600 dark:bg-primary-400 mx-auto mt-4"></div>
          </div>

          {/* Message */}
          <h2 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100 mb-4">
            Página não encontrada
          </h2>
          <p className="text-secondary-600 dark:text-secondary-400 mb-8 leading-relaxed">
            Ops! A página que você está procurando não existe ou foi movida para outro local.
          </p>

          {/* Actions */}
          <div className="space-y-4">
            <Link
              to="/"
              className="inline-flex items-center justify-center w-full px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors duration-200"
            >
              <HomeIcon className="w-5 h-5 mr-2" />
              Voltar ao Início
            </Link>
            
            <Link
              to="/catalog"
              className="inline-flex items-center justify-center w-full px-6 py-3 bg-secondary-200 hover:bg-secondary-300 dark:bg-secondary-700 dark:hover:bg-secondary-600 text-secondary-900 dark:text-secondary-100 font-medium rounded-lg transition-colors duration-200"
            >
              <MagnifyingGlassIcon className="w-5 h-5 mr-2" />
              Explorar Produtos
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default NotFoundPage;
