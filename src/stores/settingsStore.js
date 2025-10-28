import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { toast } from 'react-hot-toast';
import { clearAllData as clearAllDataUtil } from '@utils/clearAllData';

const useSettingsStore = create(
  persist(
    (set, get) => ({
      // ===== ESTADO =====
      
      // Preferências de Interface
      theme: 'system', // 'light', 'dark', 'system'
      language: 'pt-BR',
      fontSize: 'medium', // 'small', 'medium', 'large'
      compactMode: false,
      
      // Preferências de Notificações
      notifications: {
        email: {
          orderUpdates: true,
          promotions: true,
          newsletter: true,
          productRestock: false,
        },
        push: {
          orderUpdates: true,
          promotions: false,
          newsletter: false,
          productRestock: false,
        },
        sms: {
          orderUpdates: false,
          promotions: false,
        },
      },
      
      // Preferências da Loja
      storePreferences: {
        defaultPaymentMethod: null, // ID do cartão padrão
        defaultShippingAddress: null, // ID do endereço padrão
        currency: 'BRL',
        autoApplyCoupons: true,
        saveCartOnLogout: true,
        showOutOfStock: true,
        sortProductsBy: 'relevance', // 'relevance', 'price-asc', 'price-desc', 'name', 'newest'
        itemsPerPage: 20,
      },
      
      // Preferências de Privacidade
      privacy: {
        allowCookies: true,
        allowAnalytics: true,
        allowPersonalization: true,
        showPurchaseHistory: true,
        shareDataWithPartners: false,
      },
      
      // Preferências de Acessibilidade
      accessibility: {
        reduceMotion: false,
        highContrast: false,
        screenReader: false,
        keyboardNavigation: true,
      },
      
      // ===== AÇÕES =====
      
      // Atualizar tema
      setTheme: (theme) => {
        set({ theme });
        
        // Aplicar tema imediatamente
        if (theme === 'dark') {
          document.documentElement.classList.add('dark');
        } else if (theme === 'light') {
          document.documentElement.classList.remove('dark');
        } else {
          // System preference
          const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
          if (prefersDark) {
            document.documentElement.classList.add('dark');
          } else {
            document.documentElement.classList.remove('dark');
          }
        }
        
        toast.success('Tema atualizado!');
      },
      
      // Atualizar idioma
      setLanguage: (language) => {
        set({ language });
        toast.success('Idioma atualizado!');
      },
      
      // Atualizar tamanho da fonte
      setFontSize: (fontSize) => {
        set({ fontSize });
        
        // Aplicar classes CSS
        const root = document.documentElement;
        root.classList.remove('text-sm', 'text-base', 'text-lg');
        
        if (fontSize === 'small') {
          root.classList.add('text-sm');
        } else if (fontSize === 'large') {
          root.classList.add('text-lg');
        } else {
          root.classList.add('text-base');
        }
        
        toast.success('Tamanho da fonte atualizado!');
      },
      
      // Alternar modo compacto
      toggleCompactMode: () => {
        const newValue = !get().compactMode;
        set({ compactMode: newValue });
        toast.success(newValue ? 'Modo compacto ativado!' : 'Modo compacto desativado!');
      },
      
      // Atualizar notificações
      updateNotifications: (type, channel, value) => {
        const notifications = { ...get().notifications };
        notifications[channel][type] = value;
        set({ notifications });
      },
      
      // Atualizar todas as notificações de um canal
      updateNotificationChannel: (channel, enabled) => {
        const notifications = { ...get().notifications };
        Object.keys(notifications[channel]).forEach(key => {
          notifications[channel][key] = enabled;
        });
        set({ notifications });
        toast.success(`Notificações por ${channel === 'email' ? 'e-mail' : channel === 'push' ? 'push' : 'SMS'} ${enabled ? 'ativadas' : 'desativadas'}!`);
      },
      
      // Atualizar preferências da loja
      updateStorePreference: (key, value) => {
        const storePreferences = { ...get().storePreferences };
        storePreferences[key] = value;
        set({ storePreferences });
      },
      
      // Atualizar preferências de privacidade
      updatePrivacy: (key, value) => {
        const privacy = { ...get().privacy };
        privacy[key] = value;
        set({ privacy });
        
        // Aplicar mudanças de cookies/analytics imediatamente
        if (key === 'allowCookies' && !value) {
          // Limpar cookies (exceto essenciais)
          toast.info('Cookies não essenciais serão removidos.');
        }
        if (key === 'allowAnalytics' && !value) {
          toast.info('Analytics desativado.');
        }
      },
      
      // Atualizar preferências de acessibilidade
      updateAccessibility: (key, value) => {
        const accessibility = { ...get().accessibility };
        accessibility[key] = value;
        set({ accessibility });
        
        // Aplicar mudanças imediatamente
        if (key === 'reduceMotion') {
          document.documentElement.style.setProperty(
            '--animation-duration',
            value ? '0ms' : '200ms'
          );
        }
        if (key === 'highContrast') {
          if (value) {
            document.documentElement.classList.add('high-contrast');
          } else {
            document.documentElement.classList.remove('high-contrast');
          }
        }
        
        toast.success('Configuração de acessibilidade atualizada!');
      },
      
      // Exportar configurações
      exportSettings: () => {
        const settings = {
          theme: get().theme,
          language: get().language,
          fontSize: get().fontSize,
          compactMode: get().compactMode,
          notifications: get().notifications,
          storePreferences: get().storePreferences,
          privacy: get().privacy,
          accessibility: get().accessibility,
          exportedAt: new Date().toISOString(),
        };
        
        const blob = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `configuracoes-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        URL.revokeObjectURL(url);
        
        toast.success('Configurações exportadas!');
      },
      
      // Importar configurações
      importSettings: (settings) => {
        try {
          set({
            theme: settings.theme || get().theme,
            language: settings.language || get().language,
            fontSize: settings.fontSize || get().fontSize,
            compactMode: settings.compactMode !== undefined ? settings.compactMode : get().compactMode,
            notifications: settings.notifications || get().notifications,
            storePreferences: settings.storePreferences || get().storePreferences,
            privacy: settings.privacy || get().privacy,
            accessibility: settings.accessibility || get().accessibility,
          });
          
          // Aplicar tema
          get().setTheme(settings.theme || get().theme);
          
          toast.success('Configurações importadas com sucesso!');
          return { success: true };
        } catch (error) {
          toast.error('Erro ao importar configurações');
          return { success: false, error: error.message };
        }
      },
      
      // Resetar para configurações padrão
      resetToDefaults: () => {
        set({
          theme: 'system',
          language: 'pt-BR',
          fontSize: 'medium',
          compactMode: false,
          notifications: {
            email: {
              orderUpdates: true,
              promotions: true,
              newsletter: true,
              productRestock: false,
            },
            push: {
              orderUpdates: true,
              promotions: false,
              newsletter: false,
              productRestock: false,
            },
            sms: {
              orderUpdates: false,
              promotions: false,
            },
          },
          storePreferences: {
            defaultPaymentMethod: null,
            defaultShippingAddress: null,
            currency: 'BRL',
            autoApplyCoupons: true,
            saveCartOnLogout: true,
            showOutOfStock: true,
            sortProductsBy: 'relevance',
            itemsPerPage: 20,
          },
          privacy: {
            allowCookies: true,
            allowAnalytics: true,
            allowPersonalization: true,
            showPurchaseHistory: true,
            shareDataWithPartners: false,
          },
          accessibility: {
            reduceMotion: false,
            highContrast: false,
            screenReader: false,
            keyboardNavigation: true,
          },
        });
        
        // Aplicar tema padrão
        get().setTheme('system');
        
        toast.success('Configurações restauradas para o padrão!');
      },
      
      // Limpar todos os dados
      clearAllData: async () => {
        if (window.confirm('⚠️ Tem certeza que deseja limpar TODOS os dados?\n\nIsso incluirá:\n• Conta e autenticação\n• Carrinho de compras\n• Perfil e endereços\n• Cartões salvos\n• Configurações personalizadas\n• Histórico de pedidos\n\nEsta ação NÃO pode ser desfeita!')) {
          const result = await clearAllDataUtil();
          
          if (result.success) {
            toast.success('✅ Todos os dados foram limpos com sucesso!');
            
            // Recarregar página após 1.5 segundos
            setTimeout(() => {
              window.location.href = '/';
            }, 1500);
          } else {
            toast.error('❌ Erro ao limpar dados: ' + result.error);
          }
        }
      },
    }),
    {
      name: 'settings-storage',
      partialize: (state) => ({
        theme: state.theme,
        language: state.language,
        fontSize: state.fontSize,
        compactMode: state.compactMode,
        notifications: state.notifications,
        storePreferences: state.storePreferences,
        privacy: state.privacy,
        accessibility: state.accessibility,
      }),
    }
  )
);

export default useSettingsStore;

