import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { catalogService } from '@stores/catalogStore';

const SearchBar = ({ autoFocus = false, onSearch = null, className = '' }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  // Busca com debounce
  const { data: suggestions, isLoading } = useQuery({
    queryKey: ['search-suggestions', query],
    queryFn: () => catalogService.searchProducts(query),
    enabled: query.length >= 2,
    staleTime: 30000, // 30 segundos
  });

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  // Fechar dropdown ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      setIsOpen(false);
      onSearch?.();
    }
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setQuery(value);
    setIsOpen(value.length >= 2);
  };

  const handleSuggestionClick = (suggestion) => {
    navigate(`/product/${suggestion.idvariacaoproduto || suggestion.idproduto}`);
    setQuery('');
    setIsOpen(false);
    onSearch?.();
  };

  const clearSearch = () => {
    setQuery('');
    setIsOpen(false);
    inputRef.current?.focus();
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-secondary-400" />
          
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={handleInputChange}
            onFocus={() => query.length >= 2 && setIsOpen(true)}
            placeholder="Buscar produtos..."
            className="w-full pl-10 pr-10 py-2.5 bg-secondary-100 dark:bg-secondary-800 border border-secondary-200 dark:border-secondary-700 rounded-lg text-secondary-900 dark:text-secondary-100 placeholder-secondary-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
          />

          {query && (
            <button
              type="button"
              onClick={clearSearch}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          )}
        </div>
      </form>

      {/* Dropdown de Sugestões */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-secondary-800 border border-secondary-200 dark:border-secondary-700 rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto"
          >
            {isLoading ? (
              <div className="p-4 text-center">
                <div className="inline-flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-sm text-secondary-600 dark:text-secondary-400">
                    Buscando...
                  </span>
                </div>
              </div>
            ) : suggestions?.data?.length > 0 ? (
              <div className="py-2">
                {suggestions.data.slice(0, 8).map((suggestion, index) => (
                  <button
                    key={suggestion.idvariacaoproduto || suggestion.idproduto || index}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="w-full px-4 py-3 text-left hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors flex items-center space-x-3"
                  >
                    <MagnifyingGlassIcon className="w-4 h-4 text-secondary-400 flex-shrink-0" />
                    <span className="text-sm text-secondary-900 dark:text-secondary-100 truncate">
                      {suggestion.nome || suggestion.name}
                    </span>
                  </button>
                ))}
                
                {/* Ver todos os resultados */}
                <button
                  onClick={handleSubmit}
                  className="w-full px-4 py-3 text-left border-t border-secondary-200 dark:border-secondary-700 hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <MagnifyingGlassIcon className="w-4 h-4 text-primary-500 flex-shrink-0" />
                    <span className="text-sm text-primary-600 dark:text-primary-400 font-medium">
                      Ver todos os resultados para "{query}"
                    </span>
                  </div>
                </button>
              </div>
            ) : query.length >= 2 ? (
              <div className="p-4 text-center">
                <p className="text-sm text-secondary-600 dark:text-secondary-400">
                  Nenhum produto encontrado para "{query}"
                </p>
              </div>
            ) : null}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SearchBar;
