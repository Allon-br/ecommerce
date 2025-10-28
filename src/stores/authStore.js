import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axios from 'axios';
import { toast } from 'react-hot-toast';

// Configuração da API Allon
const allonApi = axios.create({
  baseURL: 'https://api.allon.cloud/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'all-token': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZGFwbGljYWNhbyI6IjE5IiwiY2hhdmVfMSI6IjA2YTAzZDQwLWEzMTktMTFmMC1hYWM1LTRiMWMxMGUzYjc2NCIsImNoYXZlXzIiOiJlZjNkM2QwZC05MDU0LTQ2MjAtYWZlNi1lNmZlYjVjY2E0ODAiLCJpYXQiOjE3NTk3OTg4MzJ9.dLvxP4eijVcdSKXEB7xxmNbOw5mSFATte4Bhp-_74_M',
  },
});

const useAuthStore = create(
  persist(
    (set, get) => ({
      // ===== ESTADO =====
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // ===== AÇÕES =====

      // Login com email/senha
      login: async (credentials) => {
        set({ isLoading: true, error: null });
        
        try {
          const payload = { email: credentials.email, senha: credentials.password };
          if (credentials.cpf) {
            payload.cpf = String(credentials.cpf).replace(/\D/g, '');
          }

          const response = await allonApi.post('/store/customer/auth', payload);
          const data = response.data || {};

          if (data.token) {
            const user = {
              id: data.idcliente,
              name: data.nome,
              email: data.email,
              cpf: data.cpf,
              phone: data.telefone1,
            };
            
            // Salvar no localStorage
            localStorage.setItem('auth_token', data.token);
            localStorage.setItem('user_data', JSON.stringify(user));
            
            set({
              user,
              token: data.token,
              isAuthenticated: true,
              isLoading: false,
              error: null,
            });
            
            toast.success('Login realizado com sucesso!');
            return { success: true, user };
          } else {
            throw new Error('Credenciais inválidas');
          }
        } catch (error) {
          const errorMessage = error.response?.data?.message || error.message || 'Erro no login';
          
          set({
            isLoading: false,
            error: errorMessage,
            isAuthenticated: false,
            user: null,
            token: null,
          });
          
          toast.error(errorMessage);
          return { success: false, error: errorMessage };
        }
      },

      // Cadastro
      register: async (userData) => {
        set({ isLoading: true, error: null });
        
        try {
          const payload = {
            cpf: String(userData.cpf).replace(/\D/g, ''),
            email: userData.email,
            nome: userData.name,
            senha: userData.password,
          };

          try {
            const response = await allonApi.post('/store/customer/register', payload);
            const data = response.data || {};
            const status = response.status;

            if (status === 200 || status === 201 || status === 204) {
              if (data.token) {
                const user = {
                  id: data.idcliente,
                  name: data.nome,
                  email: data.email,
                  cpf: data.cpf,
                };
                
                localStorage.setItem('auth_token', data.token);
                localStorage.setItem('user_data', JSON.stringify(user));
                
                set({
                  user,
                  token: data.token,
                  isAuthenticated: true,
                  isLoading: false,
                  error: null,
                });
                
                toast.success('Cadastro realizado com sucesso!');
                return { success: true, user };
              }
              
              toast.success('Cadastro realizado! Faça login para continuar.');
              set({ isLoading: false });
              return { success: true, requiresLogin: true };
            }
          } catch (error) {
            // Fallback: tentar fazer login se o usuário já existe (erro 500)
            const status = error?.response?.status;
            if (status === 500) {
              const loginPayload = { email: userData.email, senha: userData.password };
              if (userData.cpf) loginPayload.cpf = String(userData.cpf).replace(/\D/g, '');
              
              const loginResp = await allonApi.post('/store/customer/auth', loginPayload);
              const data = loginResp.data || {};
              
              if (data.token) {
                const user = {
                  id: data.idcliente,
                  name: data.nome,
                  email: data.email,
                  cpf: data.cpf,
                  phone: data.telefone1,
                };
                
                localStorage.setItem('auth_token', data.token);
                localStorage.setItem('user_data', JSON.stringify(user));
                
                set({
                  user,
                  token: data.token,
                  isAuthenticated: true,
                  isLoading: false,
                  error: null,
                });
                
                toast.success('Login realizado com sucesso!');
                return { success: true, user };
              }
            }
            throw error;
          }

          throw new Error('Falha no cadastro');
        } catch (error) {
          const errorMessage = error.response?.data?.message || error.message || 'Erro no cadastro';
          
          set({
            isLoading: false,
            error: errorMessage,
            isAuthenticated: false,
            user: null,
            token: null,
          });
          
          toast.error(errorMessage);
          return { success: false, error: errorMessage };
        }
      },

      // Login com Google
      loginWithGoogle: async (accessToken, cpf = null) => {
        set({ isLoading: true, error: null });
        
        try {
          const payload = { accessToken };
          if (cpf) payload.cpf = cpf;

          const response = await allonApi.post('/store/customer/g/oauth', payload);
          const data = response.data || {};

          if (data.token) {
            const user = {
              id: data.idcliente,
              name: data.nome,
              email: data.email,
              cpf: data.cpf,
              phone: data.telefone1,
              googleAuth: true,
            };
            
            // Salvar no localStorage
            localStorage.setItem('auth_token', data.token);
            localStorage.setItem('user_data', JSON.stringify(user));
            
            set({
              user,
              token: data.token,
              isAuthenticated: true,
              isLoading: false,
              error: null,
            });
            
            toast.success('Login com Google realizado!');
            return { success: true, user };
          } else {
            throw new Error('Erro no login com Google');
          }
        } catch (error) {
          const errorMessage = error.response?.data?.message || error.message || 'Erro no login com Google';
          
          // Se erro for CPF_REQUIRED, retornar informação específica
          if (error.response?.data?.code === 'CPF_REQUIRED') {
            set({ isLoading: false, error: null });
            return { success: false, requiresCpf: true, error: errorMessage };
          }
          
          set({
            isLoading: false,
            error: errorMessage,
            isAuthenticated: false,
            user: null,
            token: null,
          });
          
          toast.error(errorMessage);
          return { success: false, error: errorMessage };
        }
      },

      // Refresh token
      refreshToken: async () => {
        const currentToken = get().token;
        if (!currentToken) return { success: false, error: 'No token available' };
        
        set({ isLoading: true });
        
        try {
          const response = await allonApi.get('/store/customer', {
            headers: { Authorization: `Bearer ${currentToken}` },
          });
          const data = response.data || {};

          const user = {
            id: data.idcliente,
            name: data.nome,
            email: data.email,
            cpf: data.cpf,
            phone: data.telefone1,
          };
          
          // Atualizar localStorage
          localStorage.setItem('user_data', JSON.stringify(user));
          
          set({
            user,
            token: currentToken,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
          
          return { success: true, user };
        } catch (error) {
          // Token inválido, fazer logout
          get().logout();
          return { success: false, error: 'Token expirado' };
        }
      },

      // Logout
      logout: async () => {
        set({ isLoading: true });
        
        // Limpar estado local (JWT stateless)
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user_data');
        
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
        });
        
        toast.success('Logout realizado com sucesso!');
      },

      // Atualizar perfil do usuário
      updateUser: (userData) => {
        const currentUser = get().user;
        const updatedUser = { ...currentUser, ...userData };
        
        // Atualizar localStorage
        localStorage.setItem('user_data', JSON.stringify(updatedUser));
        
        set({ user: updatedUser });
      },

      // Limpar erro
      clearError: () => {
        set({ error: null });
      },

      // Verificar se token está válido
      checkAuth: () => {
        const token = localStorage.getItem('auth_token');
        const userData = localStorage.getItem('user_data');
        
        if (token && userData) {
          try {
            const user = JSON.parse(userData);
            set({
              user,
              token,
              isAuthenticated: true,
              isLoading: false,
            });
            return true;
          } catch (error) {
            // Dados corrompidos, limpar
            localStorage.removeItem('auth_token');
            localStorage.removeItem('user_data');
            return false;
          }
        }
        
        return false;
      },

      // Verificar se usuário tem permissão
      hasPermission: (permission) => {
        const user = get().user;
        return user?.permissions?.includes(permission) || false;
      },

      // Verificar se usuário tem role
      hasRole: (role) => {
        const user = get().user;
        return user?.role === role || user?.roles?.includes(role) || false;
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

export default useAuthStore;
