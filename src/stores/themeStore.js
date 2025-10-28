import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useThemeStore = create(
  persist(
    (set, get) => ({
      // ===== ESTADO =====
      theme: 'light', // 'light' | 'dark' | 'system'
      brand: 'default', // 'default' | 'ifood' | 'custom'
      customColors: null,
      systemTheme: 'light',

      // ===== AÇÕES =====

      // Definir tema
      setTheme: (theme) => {
        set({ theme });
        get().applyTheme();
      },

      // Definir marca/brand
      setBrand: (brand) => {
        set({ brand });
        get().applyBrand();
      },

      // Definir cores customizadas
      setCustomColors: (colors) => {
        set({ customColors: colors });
        if (get().brand === 'custom') {
          get().applyBrand();
        }
      },

      // Toggle entre claro/escuro
      toggleTheme: () => {
        const currentTheme = get().theme;
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        get().setTheme(newTheme);
      },

      // Detectar tema do sistema
      detectSystemTheme: () => {
        const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        set({ systemTheme });
        
        if (get().theme === 'system') {
          get().applyTheme();
        }
      },

      // Aplicar tema ao DOM
      applyTheme: () => {
        const { theme, systemTheme } = get();
        const effectiveTheme = theme === 'system' ? systemTheme : theme;
        
        const root = document.documentElement;
        
        // Remover classes de tema existentes
        root.classList.remove('light', 'dark');
        
        // Adicionar nova classe de tema
        root.classList.add(effectiveTheme);
        
        // Atualizar meta theme-color para mobile
        const metaThemeColor = document.querySelector('meta[name="theme-color"]');
        if (metaThemeColor) {
          const color = effectiveTheme === 'dark' ? '#0f172a' : '#ffffff';
          metaThemeColor.setAttribute('content', color);
        }
      },

      // Aplicar marca/brand
      applyBrand: () => {
        const { brand, customColors } = get();
        const root = document.documentElement;
        
        // Remover atributos de marca existentes
        root.removeAttribute('data-theme');
        
        switch (brand) {
          case 'ifood':
            root.setAttribute('data-theme', 'ifood');
            break;
            
          case 'custom':
            if (customColors) {
              get().applyCustomColors(customColors);
            }
            break;
            
          case 'default':
          default:
            // Usar cores padrão (já definidas no CSS)
            break;
        }
      },

      // Aplicar cores customizadas
      applyCustomColors: (colors) => {
        const root = document.documentElement;
        
        // Aplicar cores primárias
        if (colors.primary) {
          Object.entries(colors.primary).forEach(([shade, color]) => {
            root.style.setProperty(`--color-primary-${shade}`, color);
          });
        }
        
        // Aplicar cores secundárias
        if (colors.secondary) {
          Object.entries(colors.secondary).forEach(([shade, color]) => {
            root.style.setProperty(`--color-secondary-${shade}`, color);
          });
        }
        
        // Aplicar outras cores customizadas
        if (colors.custom) {
          Object.entries(colors.custom).forEach(([property, color]) => {
            root.style.setProperty(`--color-${property}`, color);
          });
        }
      },

      // Obter tema efetivo (resolvendo 'system')
      getEffectiveTheme: () => {
        const { theme, systemTheme } = get();
        return theme === 'system' ? systemTheme : theme;
      },

      // Verificar se é tema escuro
      isDark: () => {
        return get().getEffectiveTheme() === 'dark';
      },

      // Verificar se é tema claro
      isLight: () => {
        return get().getEffectiveTheme() === 'light';
      },

      // Inicializar tema
      initialize: () => {
        // Detectar tema do sistema
        get().detectSystemTheme();
        
        // Aplicar tema e marca
        get().applyTheme();
        get().applyBrand();
        
        // Escutar mudanças no tema do sistema
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        mediaQuery.addEventListener('change', get().detectSystemTheme);
        
        return () => {
          mediaQuery.removeEventListener('change', get().detectSystemTheme);
        };
      },

      // Presets de marcas conhecidas
      brandPresets: {
        default: {
          name: 'Padrão',
          primary: {
            500: '#3b82f6',
            600: '#2563eb',
            700: '#1d4ed8',
          }
        },
        ifood: {
          name: 'iFood Style',
          primary: {
            500: '#ef4444',
            600: '#dc2626',
            700: '#b91c1c',
          }
        },
        shopee: {
          name: 'Shopee Style',
          primary: {
            500: '#f97316',
            600: '#ea580c',
            700: '#c2410c',
          }
        },
        mercadolivre: {
          name: 'Mercado Livre Style',
          primary: {
            500: '#eab308',
            600: '#ca8a04',
            700: '#a16207',
          }
        }
      },

      // Aplicar preset de marca
      applyBrandPreset: (presetName) => {
        const preset = get().brandPresets[presetName];
        if (preset) {
          set({ 
            brand: 'custom',
            customColors: preset
          });
          get().applyBrand();
        }
      },

      // Resetar para tema padrão
      reset: () => {
        set({
          theme: 'light',
          brand: 'default',
          customColors: null,
        });
        get().applyTheme();
        get().applyBrand();
      },
    }),
    {
      name: 'theme-storage',
      partialize: (state) => ({
        theme: state.theme,
        brand: state.brand,
        customColors: state.customColors,
      }),
    }
  )
);

export default useThemeStore;
