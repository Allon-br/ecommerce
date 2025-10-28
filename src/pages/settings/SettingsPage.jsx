import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Cog6ToothIcon,
  BellIcon,
  ShieldCheckIcon,
  PaintBrushIcon,
  GlobeAltIcon,
  EyeSlashIcon,
  ArrowDownTrayIcon,
  ArrowUpTrayIcon,
  TrashIcon,
  MoonIcon,
  SunIcon,
  ComputerDesktopIcon,
  CheckIcon,
} from '@heroicons/react/24/outline';
import useSettingsStore from '@stores/settingsStore';
import useUserStore from '@stores/userStore';

const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState('appearance');
  const [fileInputKey, setFileInputKey] = useState(Date.now());

  const {
    theme,
    language,
    fontSize,
    compactMode,
    notifications,
    storePreferences,
    privacy,
    accessibility,
    setTheme,
    setLanguage,
    setFontSize,
    toggleCompactMode,
    updateNotifications,
    updateNotificationChannel,
    updateStorePreference,
    updatePrivacy,
    updateAccessibility,
    exportSettings,
    importSettings,
    resetToDefaults,
    clearAllData,
  } = useSettingsStore();

  const { addresses, cards } = useUserStore();

  const tabs = [
    { id: 'appearance', name: 'Aparência', icon: PaintBrushIcon },
    { id: 'notifications', name: 'Notificações', icon: BellIcon },
    { id: 'store', name: 'Loja', icon: Cog6ToothIcon },
    { id: 'privacy', name: 'Privacidade', icon: ShieldCheckIcon },
    { id: 'accessibility', name: 'Acessibilidade', icon: EyeSlashIcon },
    { id: 'data', name: 'Dados', icon: GlobeAltIcon },
  ];

  const handleImportSettings = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const settings = JSON.parse(e.target.result);
        importSettings(settings);
        setFileInputKey(Date.now()); // Reset file input
      } catch (error) {
        console.error('Erro ao importar configurações:', error);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-900">
      <div className="container-app py-4 sm:py-8 px-4 sm:px-6">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-secondary-900 dark:text-secondary-100 mb-2">
            Configurações
          </h1>
          <p className="text-sm sm:text-base text-secondary-600 dark:text-secondary-400">
            Personalize sua experiência de compra
          </p>
        </div>

        {/* Tabs */}
        <div className="mb-6 sm:mb-8">
          <div className="border-b border-secondary-200 dark:border-secondary-700 overflow-x-auto">
            <nav className="-mb-px flex space-x-4 sm:space-x-8 min-w-max sm:min-w-0">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center space-x-1 sm:space-x-2 py-2 px-2 sm:px-1 border-b-2 font-medium text-xs sm:text-sm transition-colors whitespace-nowrap ${
                      activeTab === tab.id
                        ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                        : 'border-transparent text-secondary-500 hover:text-secondary-700 dark:hover:text-secondary-300 hover:border-secondary-300'
                    }`}
                  >
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span className="hidden xs:inline">{tab.name}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-4xl">
          <AnimatePresence mode="wait">
            {/* Aparência */}
            {activeTab === 'appearance' && (
              <motion.div
                key="appearance"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <div className="space-y-6">
                  {/* Tema */}
                  <div className="card p-4 sm:p-6">
                    <h3 className="text-lg font-semibold text-secondary-900 dark:text-secondary-100 mb-4">
                      Tema
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <button
                        onClick={() => setTheme('light')}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          theme === 'light'
                            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                            : 'border-secondary-200 dark:border-secondary-700 hover:border-primary-300'
                        }`}
                      >
                        <SunIcon className="w-8 h-8 mx-auto mb-2 text-yellow-500" />
                        <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100">
                          Claro
                        </p>
                      </button>
                      <button
                        onClick={() => setTheme('dark')}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          theme === 'dark'
                            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                            : 'border-secondary-200 dark:border-secondary-700 hover:border-primary-300'
                        }`}
                      >
                        <MoonIcon className="w-8 h-8 mx-auto mb-2 text-blue-500" />
                        <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100">
                          Escuro
                        </p>
                      </button>
                      <button
                        onClick={() => setTheme('system')}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          theme === 'system'
                            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                            : 'border-secondary-200 dark:border-secondary-700 hover:border-primary-300'
                        }`}
                      >
                        <ComputerDesktopIcon className="w-8 h-8 mx-auto mb-2 text-secondary-500" />
                        <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100">
                          Sistema
                        </p>
                      </button>
                    </div>
                  </div>

                  {/* Tamanho da Fonte */}
                  <div className="card p-4 sm:p-6">
                    <h3 className="text-lg font-semibold text-secondary-900 dark:text-secondary-100 mb-4">
                      Tamanho da Fonte
                    </h3>
                    <div className="grid grid-cols-3 gap-3">
                      {['small', 'medium', 'large'].map((size) => (
                        <button
                          key={size}
                          onClick={() => setFontSize(size)}
                          className={`p-3 sm:p-4 rounded-lg border-2 transition-all ${
                            fontSize === size
                              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                              : 'border-secondary-200 dark:border-secondary-700 hover:border-primary-300'
                          }`}
                        >
                          <p className={`font-medium text-secondary-900 dark:text-secondary-100 ${
                            size === 'small' ? 'text-sm' : size === 'large' ? 'text-lg' : 'text-base'
                          }`}>
                            {size === 'small' ? 'Pequeno' : size === 'medium' ? 'Médio' : 'Grande'}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Idioma */}
                  <div className="card p-4 sm:p-6">
                    <h3 className="text-lg font-semibold text-secondary-900 dark:text-secondary-100 mb-4">
                      Idioma
                    </h3>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="input-field w-full sm:w-auto"
                    >
                      <option value="pt-BR">Português (Brasil)</option>
                      <option value="en-US">English (US)</option>
                      <option value="es-ES">Español</option>
                    </select>
                  </div>

                  {/* Modo Compacto */}
                  <div className="card p-4 sm:p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-secondary-900 dark:text-secondary-100">
                          Modo Compacto
                        </h3>
                        <p className="text-sm text-secondary-600 dark:text-secondary-400 mt-1">
                          Reduza o espaçamento entre elementos
                        </p>
                      </div>
                      <button
                        onClick={toggleCompactMode}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          compactMode ? 'bg-primary-600' : 'bg-secondary-300 dark:bg-secondary-600'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            compactMode ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Notificações */}
            {activeTab === 'notifications' && (
              <motion.div
                key="notifications"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <div className="space-y-6">
                  {/* E-mail */}
                  <div className="card p-4 sm:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
                      <h3 className="text-lg font-semibold text-secondary-900 dark:text-secondary-100">
                        Notificações por E-mail
                      </h3>
                      <button
                        onClick={() => {
                          const allEnabled = Object.values(notifications.email).every(v => v);
                          updateNotificationChannel('email', !allEnabled);
                        }}
                        className="btn-secondary text-sm w-full sm:w-auto"
                      >
                        {Object.values(notifications.email).every(v => v) ? 'Desativar Todas' : 'Ativar Todas'}
                      </button>
                    </div>
                    <div className="space-y-4">
                      {Object.entries(notifications.email).map(([key, value]) => (
                        <div key={key} className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100">
                              {key === 'orderUpdates' ? 'Atualizações de Pedidos' :
                               key === 'promotions' ? 'Promoções' :
                               key === 'newsletter' ? 'Newsletter' :
                               'Reabastecimento de Produtos'}
                            </p>
                          </div>
                          <button
                            onClick={() => updateNotifications(key, 'email', !value)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                              value ? 'bg-primary-600' : 'bg-secondary-300 dark:bg-secondary-600'
                            }`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                value ? 'translate-x-6' : 'translate-x-1'
                              }`}
                            />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Push */}
                  <div className="card p-4 sm:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
                      <h3 className="text-lg font-semibold text-secondary-900 dark:text-secondary-100">
                        Notificações Push
                      </h3>
                      <button
                        onClick={() => {
                          const allEnabled = Object.values(notifications.push).every(v => v);
                          updateNotificationChannel('push', !allEnabled);
                        }}
                        className="btn-secondary text-sm w-full sm:w-auto"
                      >
                        {Object.values(notifications.push).every(v => v) ? 'Desativar Todas' : 'Ativar Todas'}
                      </button>
                    </div>
                    <div className="space-y-4">
                      {Object.entries(notifications.push).map(([key, value]) => (
                        <div key={key} className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100">
                              {key === 'orderUpdates' ? 'Atualizações de Pedidos' :
                               key === 'promotions' ? 'Promoções' :
                               key === 'newsletter' ? 'Newsletter' :
                               'Reabastecimento de Produtos'}
                            </p>
                          </div>
                          <button
                            onClick={() => updateNotifications(key, 'push', !value)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                              value ? 'bg-primary-600' : 'bg-secondary-300 dark:bg-secondary-600'
                            }`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                value ? 'translate-x-6' : 'translate-x-1'
                              }`}
                            />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* SMS */}
                  <div className="card p-4 sm:p-6">
                    <h3 className="text-lg font-semibold text-secondary-900 dark:text-secondary-100 mb-4">
                      Notificações por SMS
                    </h3>
                    <div className="space-y-4">
                      {Object.entries(notifications.sms).map(([key, value]) => (
                        <div key={key} className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100">
                              {key === 'orderUpdates' ? 'Atualizações de Pedidos' : 'Promoções'}
                            </p>
                          </div>
                          <button
                            onClick={() => updateNotifications(key, 'sms', !value)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                              value ? 'bg-primary-600' : 'bg-secondary-300 dark:bg-secondary-600'
                            }`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                value ? 'translate-x-6' : 'translate-x-1'
                              }`}
                            />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Preferências da Loja */}
            {activeTab === 'store' && (
              <motion.div
                key="store"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <div className="space-y-6">
                  {/* Pagamento Padrão */}
                  <div className="card p-4 sm:p-6">
                    <h3 className="text-lg font-semibold text-secondary-900 dark:text-secondary-100 mb-4">
                      Método de Pagamento Padrão
                    </h3>
                    <select
                      value={storePreferences.defaultPaymentMethod || ''}
                      onChange={(e) => updateStorePreference('defaultPaymentMethod', e.target.value || null)}
                      className="input-field w-full"
                    >
                      <option value="">Nenhum (escolher sempre)</option>
                      {cards.map((card) => (
                        <option key={card.id} value={card.id}>
                          {card.nickname} - •••• {card.lastFourDigits}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Endereço de Entrega Padrão */}
                  <div className="card p-4 sm:p-6">
                    <h3 className="text-lg font-semibold text-secondary-900 dark:text-secondary-100 mb-4">
                      Endereço de Entrega Padrão
                    </h3>
                    <select
                      value={storePreferences.defaultShippingAddress || ''}
                      onChange={(e) => updateStorePreference('defaultShippingAddress', e.target.value || null)}
                      className="input-field w-full"
                    >
                      <option value="">Nenhum (escolher sempre)</option>
                      {addresses.map((address) => (
                        <option key={address.id} value={address.id}>
                          {address.name || 'Endereço'} - {address.street}, {address.number}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Ordenação de Produtos */}
                  <div className="card p-4 sm:p-6">
                    <h3 className="text-lg font-semibold text-secondary-900 dark:text-secondary-100 mb-4">
                      Ordenação Padrão de Produtos
                    </h3>
                    <select
                      value={storePreferences.sortProductsBy}
                      onChange={(e) => updateStorePreference('sortProductsBy', e.target.value)}
                      className="input-field w-full"
                    >
                      <option value="relevance">Relevância</option>
                      <option value="price-asc">Menor Preço</option>
                      <option value="price-desc">Maior Preço</option>
                      <option value="name">Nome (A-Z)</option>
                      <option value="newest">Mais Recentes</option>
                    </select>
                  </div>

                  {/* Items por Página */}
                  <div className="card p-4 sm:p-6">
                    <h3 className="text-lg font-semibold text-secondary-900 dark:text-secondary-100 mb-4">
                      Produtos por Página
                    </h3>
                    <select
                      value={storePreferences.itemsPerPage}
                      onChange={(e) => updateStorePreference('itemsPerPage', parseInt(e.target.value))}
                      className="input-field w-full"
                    >
                      <option value="12">12</option>
                      <option value="20">20</option>
                      <option value="40">40</option>
                      <option value="60">60</option>
                    </select>
                  </div>

                  {/* Opções Adicionais */}
                  <div className="card p-4 sm:p-6">
                    <h3 className="text-lg font-semibold text-secondary-900 dark:text-secondary-100 mb-4">
                      Opções Adicionais
                    </h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100">
                            Aplicar Cupons Automaticamente
                          </p>
                          <p className="text-xs text-secondary-600 dark:text-secondary-400 mt-1">
                            Aplicar cupons disponíveis automaticamente no carrinho
                          </p>
                        </div>
                        <button
                          onClick={() => updateStorePreference('autoApplyCoupons', !storePreferences.autoApplyCoupons)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            storePreferences.autoApplyCoupons ? 'bg-primary-600' : 'bg-secondary-300 dark:bg-secondary-600'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              storePreferences.autoApplyCoupons ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100">
                            Salvar Carrinho ao Sair
                          </p>
                          <p className="text-xs text-secondary-600 dark:text-secondary-400 mt-1">
                            Manter itens no carrinho após logout
                          </p>
                        </div>
                        <button
                          onClick={() => updateStorePreference('saveCartOnLogout', !storePreferences.saveCartOnLogout)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            storePreferences.saveCartOnLogout ? 'bg-primary-600' : 'bg-secondary-300 dark:bg-secondary-600'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              storePreferences.saveCartOnLogout ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100">
                            Mostrar Produtos Fora de Estoque
                          </p>
                          <p className="text-xs text-secondary-600 dark:text-secondary-400 mt-1">
                            Exibir produtos indisponíveis nas listagens
                          </p>
                        </div>
                        <button
                          onClick={() => updateStorePreference('showOutOfStock', !storePreferences.showOutOfStock)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            storePreferences.showOutOfStock ? 'bg-primary-600' : 'bg-secondary-300 dark:bg-secondary-600'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              storePreferences.showOutOfStock ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Privacidade */}
            {activeTab === 'privacy' && (
              <motion.div
                key="privacy"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <div className="space-y-6">
                  <div className="card p-4 sm:p-6">
                    <h3 className="text-lg font-semibold text-secondary-900 dark:text-secondary-100 mb-4">
                      Configurações de Privacidade
                    </h3>
                    <div className="space-y-4">
                      {Object.entries(privacy).map(([key, value]) => (
                        <div key={key} className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100">
                              {key === 'allowCookies' ? 'Permitir Cookies' :
                               key === 'allowAnalytics' ? 'Permitir Analytics' :
                               key === 'allowPersonalization' ? 'Permitir Personalização' :
                               key === 'showPurchaseHistory' ? 'Mostrar Histórico de Compras' :
                               'Compartilhar Dados com Parceiros'}
                            </p>
                            <p className="text-xs text-secondary-600 dark:text-secondary-400 mt-1">
                              {key === 'allowCookies' ? 'Cookies melhoram sua experiência' :
                               key === 'allowAnalytics' ? 'Nos ajuda a melhorar o site' :
                               key === 'allowPersonalization' ? 'Recomendações personalizadas' :
                               key === 'showPurchaseHistory' ? 'Exibir compras anteriores' :
                               'Para ofertas de parceiros'}
                            </p>
                          </div>
                          <button
                            onClick={() => updatePrivacy(key, !value)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                              value ? 'bg-primary-600' : 'bg-secondary-300 dark:bg-secondary-600'
                            }`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                value ? 'translate-x-6' : 'translate-x-1'
                              }`}
                            />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Acessibilidade */}
            {activeTab === 'accessibility' && (
              <motion.div
                key="accessibility"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <div className="space-y-6">
                  <div className="card p-4 sm:p-6">
                    <h3 className="text-lg font-semibold text-secondary-900 dark:text-secondary-100 mb-4">
                      Configurações de Acessibilidade
                    </h3>
                    <div className="space-y-4">
                      {Object.entries(accessibility).map(([key, value]) => (
                        <div key={key} className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100">
                              {key === 'reduceMotion' ? 'Reduzir Movimento' :
                               key === 'highContrast' ? 'Alto Contraste' :
                               key === 'screenReader' ? 'Leitor de Tela' :
                               'Navegação por Teclado'}
                            </p>
                            <p className="text-xs text-secondary-600 dark:text-secondary-400 mt-1">
                              {key === 'reduceMotion' ? 'Desabilita animações' :
                               key === 'highContrast' ? 'Cores mais contrastantes' :
                               key === 'screenReader' ? 'Otimizado para leitores de tela' :
                               'Suporte para navegação por teclado'}
                            </p>
                          </div>
                          <button
                            onClick={() => updateAccessibility(key, !value)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                              value ? 'bg-primary-600' : 'bg-secondary-300 dark:bg-secondary-600'
                            }`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                value ? 'translate-x-6' : 'translate-x-1'
                              }`}
                            />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Dados */}
            {activeTab === 'data' && (
              <motion.div
                key="data"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <div className="space-y-6">
                  {/* Exportar/Importar */}
                  <div className="card p-4 sm:p-6">
                    <h3 className="text-lg font-semibold text-secondary-900 dark:text-secondary-100 mb-4">
                      Gerenciar Configurações
                    </h3>
                    <div className="space-y-3">
                      <button
                        onClick={exportSettings}
                        className="btn-secondary w-full flex items-center justify-center space-x-2"
                      >
                        <ArrowDownTrayIcon className="w-5 h-5" />
                        <span>Exportar Configurações</span>
                      </button>
                      
                      <label className="btn-secondary w-full flex items-center justify-center space-x-2 cursor-pointer">
                        <ArrowUpTrayIcon className="w-5 h-5" />
                        <span>Importar Configurações</span>
                        <input
                          key={fileInputKey}
                          type="file"
                          accept=".json"
                          onChange={handleImportSettings}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Resetar */}
                  <div className="card p-4 sm:p-6">
                    <h3 className="text-lg font-semibold text-secondary-900 dark:text-secondary-100 mb-4">
                      Restaurar Padrões
                    </h3>
                    <p className="text-sm text-secondary-600 dark:text-secondary-400 mb-4">
                      Restaurar todas as configurações para os valores padrão
                    </p>
                    <button
                      onClick={resetToDefaults}
                      className="btn-secondary w-full sm:w-auto"
                    >
                      Restaurar Configurações
                    </button>
                  </div>

                  {/* Limpar Dados */}
                  <div className="card p-4 sm:p-6 border-2 border-red-200 dark:border-red-900">
                    <h3 className="text-lg font-semibold text-red-600 dark:text-red-400 mb-4">
                      Zona de Perigo
                    </h3>
                    <p className="text-sm text-secondary-600 dark:text-secondary-400 mb-4">
                      Limpar todos os dados armazenados localmente (carrinho, perfil, configurações, etc.)
                    </p>
                    <button
                      onClick={clearAllData}
                      className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 w-full sm:w-auto justify-center transition-colors"
                    >
                      <TrashIcon className="w-5 h-5" />
                      <span>Limpar Todos os Dados</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;


