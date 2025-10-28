import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const AuthLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-100 dark:from-secondary-900 dark:to-secondary-800 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Logo */}
        <Link to="/" className="flex justify-center">
          <motion.div 
            className="flex items-center space-x-2"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="w-12 h-12 bg-primary-600 dark:bg-primary-400 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white dark:text-secondary-900 font-bold text-xl">E</span>
            </div>
            <span className="text-2xl font-bold text-primary-600 dark:text-primary-400">
              E-commerce
            </span>
          </motion.div>
        </Link>

        {/* Subtitle */}
        <motion.p 
          className="mt-4 text-center text-sm text-secondary-600 dark:text-secondary-400"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          Sua loja online moderna e segura
        </motion.p>
      </div>

      {/* Content */}
      <motion.div 
        className="mt-8 sm:mx-auto sm:w-full sm:max-w-md"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <div className="bg-white dark:bg-secondary-800 py-8 px-4 shadow-xl rounded-2xl sm:px-10 border border-secondary-200 dark:border-secondary-700">
          {children}
        </div>
      </motion.div>

      {/* Footer */}
      <motion.div 
        className="mt-8 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.5 }}
      >
        <p className="text-xs text-secondary-500 dark:text-secondary-400">
          © 2025 E-commerce Modular. Todos os direitos reservados.
        </p>
      </motion.div>
    </div>
  );
};

export default AuthLayout;
