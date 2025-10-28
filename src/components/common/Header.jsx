import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  MagnifyingGlassIcon, 
  ShoppingCartIcon, 
  UserIcon,
  Bars3Icon,
  XMarkIcon,
  SunIcon,
  MoonIcon
} from '@heroicons/react/24/outline';
import { motion, AnimatePresence } from 'framer-motion';

// Stores
import useAuthStore from '@stores/authStore';
import useCartStore from '@stores/cartStore';
import useThemeStore from '@stores/themeStore';

// Components
import SearchBar from '@components/search/SearchBar';
import UserMenu from '@components/auth/UserMenu';

const Header = () => {
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Stores
  const { isAuthenticated, user } = useAuthStore();
  const { getTotalItems, openCart } = useCartStore();
  const { theme, toggleTheme, isDark } = useThemeStore();

  const totalItems = getTotalItems();

  const handleCartClick = () => {
    // Sempre permitir abrir o carrinho, mesmo sem login
    openCart();
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-secondary-900 backdrop-blur-md border-b border-secondary-200 dark:border-secondary-800 transition-colors duration-300">
      <div className="container-app">
        <div className="flex items-center justify-between h-16 lg:h-20">
          
          {/* ===== LOGO ===== */}
          <div className="flex items-center space-x-4">
            {/* Mobile Menu Button */}
            <button
              onClick={toggleMobileMenu}
              className="lg:hidden p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors"
              aria-label="Menu"
            >
              {isMobileMenuOpen ? (
                <XMarkIcon className="w-6 h-6" />
              ) : (
                <Bars3Icon className="w-6 h-6" />
              )}
            </button>

            {/* Logo */}
            <Link 
              to="/" 
              className="flex items-center space-x-2 text-xl font-bold text-primary-600 dark:text-primary-400"
              onClick={closeMobileMenu}
            >
              <div className="w-8 h-8 bg-primary-600 dark:bg-primary-400 rounded-lg flex items-center justify-center">
                <span className="text-white dark:text-secondary-900 font-bold text-sm">E</span>
              </div>
              <span className="hidden sm:block">E-commerce</span>
            </Link>
          </div>

          {/* ===== NAVIGATION (Desktop) ===== */}
          <nav className="hidden lg:flex items-center space-x-8 ml-12 text-secondary-700 dark:text-secondary-200">
            <Link 
              to="/catalog" 
              className="text-secondary-700 dark:text-secondary-300 hover:text-primary-600 dark:hover:text-primary-400 font-medium transition-colors"
            >
              Produtos
            </Link>
            <Link 
              to="/catalog?category=ofertas" 
              className="text-secondary-700 dark:text-secondary-300 hover:text-primary-600 dark:hover:text-primary-400 font-medium transition-colors"
            >
              Ofertas
            </Link>
            <Link 
              to="/catalog?category=novidades" 
              className="text-secondary-700 dark:text-secondary-300 hover:text-primary-600 dark:hover:text-primary-400 font-medium transition-colors"
            >
              Novidades
            </Link>
          </nav>

          {/* ===== SEARCH BAR (Desktop) ===== */}
          <div className="hidden lg:block flex-1 max-w-md mx-12">
            <SearchBar />
          </div>

          {/* ===== ACTIONS ===== */}
          <div className="flex items-center space-x-2">
            
            {/* Search Button (Mobile) */}
            <button
              onClick={() => setIsSearchOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors"
              aria-label="Buscar"
            >
              <MagnifyingGlassIcon className="w-6 h-6" />
            </button>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors"
              aria-label={isDark() ? 'Tema claro' : 'Tema escuro'}
            >
              {isDark() ? (
                <SunIcon className="w-6 h-6" />
              ) : (
                <MoonIcon className="w-6 h-6" />
              )}
            </button>

            {/* Cart */}
            <button
              onClick={handleCartClick}
              className="relative p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors"
              aria-label="Carrinho"
            >
              <ShoppingCartIcon className="w-6 h-6" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {totalItems > 99 ? '99+' : totalItems}
                </span>
              )}
            </button>

            {/* User Menu */}
            {isAuthenticated ? (
              <UserMenu user={user} />
            ) : (
              <div className="hidden sm:flex items-center space-x-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-secondary-700 dark:text-secondary-300 hover:text-primary-600 dark:hover:text-primary-400 font-medium transition-colors"
                >
                  Entrar
                </Link>
                <Link
                  to="/register"
                  className="btn-primary"
                >
                  Cadastrar
                </Link>
              </div>
            )}

            {/* User Icon (Mobile) */}
            {!isAuthenticated && (
              <Link
                to="/login"
                className="sm:hidden p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors"
                aria-label="Login"
              >
                <UserIcon className="w-6 h-6" />
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* ===== MOBILE MENU ===== */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden border-t border-secondary-200 dark:border-secondary-800 bg-white dark:bg-secondary-950"
          >
            <div className="container-app py-4">
              <nav className="flex flex-col space-y-4">
                <Link 
                  to="/catalog" 
                  className="text-secondary-700 dark:text-secondary-300 hover:text-primary-600 dark:hover:text-primary-400 font-medium py-2 transition-colors"
                  onClick={closeMobileMenu}
                >
                  Produtos
                </Link>
                <Link 
                  to="/catalog?category=ofertas" 
                  className="text-secondary-700 dark:text-secondary-300 hover:text-primary-600 dark:hover:text-primary-400 font-medium py-2 transition-colors"
                  onClick={closeMobileMenu}
                >
                  Ofertas
                </Link>
                <Link 
                  to="/catalog?category=novidades" 
                  className="text-secondary-700 dark:text-secondary-300 hover:text-primary-600 dark:hover:text-primary-400 font-medium py-2 transition-colors"
                  onClick={closeMobileMenu}
                >
                  Novidades
                </Link>
                
                {!isAuthenticated && (
                  <div className="flex flex-col space-y-2 pt-4 border-t border-secondary-200 dark:border-secondary-700">
                    <Link
                      to="/login"
                      className="text-secondary-700 dark:text-secondary-300 hover:text-primary-600 dark:hover:text-primary-400 font-medium py-2 transition-colors"
                      onClick={closeMobileMenu}
                    >
                      Entrar
                    </Link>
                    <Link
                      to="/register"
                      className="btn-primary w-fit"
                      onClick={closeMobileMenu}
                    >
                      Cadastrar
                    </Link>
                  </div>
                )}
              </nav>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== MOBILE SEARCH OVERLAY ===== */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="lg:hidden fixed inset-0 z-50 bg-white dark:bg-secondary-950"
          >
            <div className="container-app py-4">
              <div className="flex items-center space-x-4 mb-4">
                <button
                  onClick={() => setIsSearchOpen(false)}
                  className="p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors"
                >
                  <XMarkIcon className="w-6 h-6" />
                </button>
                <div className="flex-1">
                  <SearchBar 
                    autoFocus 
                    onSearch={() => setIsSearchOpen(false)}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;
