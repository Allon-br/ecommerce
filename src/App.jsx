import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { useEffect } from 'react';

// Stores
import useAuthStore from '@stores/authStore';
import useThemeStore from '@stores/themeStore';

// Layouts
import MainLayout from '@components/layouts/MainLayout';
import AuthLayout from '@components/layouts/AuthLayout';

// Pages
import HomePage from '@pages/HomePage';
import LoginPage from '@pages/auth/LoginPage';
import RegisterPage from '@pages/auth/RegisterPage';
import CatalogPage from '@pages/catalog/CatalogPage';
import ProductPage from '@pages/catalog/ProductPage';
import CartPage from '@pages/cart/CartPage';
import CheckoutPage from '@pages/checkout/CheckoutPage';
import ProfilePage from '@pages/profile/ProfilePage';
import SettingsPage from '@pages/settings/SettingsPage';
import OrdersPage from '@pages/orders/OrdersPage';
import OrderDetailsPage from '@pages/orders/OrderDetailsPage';
import NotFoundPage from '@pages/NotFoundPage';
import VariationsDemo from '@pages/VariationsDemo';

// Components
import ProtectedRoute from '@components/auth/ProtectedRoute';
import LoadingSpinner from '@components/ui/LoadingSpinner';

// Configuração do React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutos
    },
  },
});

function App() {
  const { checkAuth, isLoading: authLoading } = useAuthStore();
  const { initialize: initializeTheme } = useThemeStore();

  useEffect(() => {
    // Inicializar autenticação
    checkAuth();
    
    // Inicializar tema
    const cleanup = initializeTheme();
    
    return cleanup;
  }, [checkAuth, initializeTheme]);

  // Loading inicial
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-secondary-50 dark:bg-secondary-900">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="min-h-screen bg-secondary-50 dark:bg-secondary-900 transition-colors duration-300">
          <Routes>
            {/* ===== ROTAS PÚBLICAS ===== */}
            
            {/* Home */}
            <Route
              path="/"
              element={
                <MainLayout>
                  <HomePage />
                </MainLayout>
              }
            />

            {/* Catálogo */}
            <Route
              path="/catalog"
              element={
                <MainLayout>
                  <CatalogPage />
                </MainLayout>
              }
            />

            <Route
              path="/catalog/category/:categoryId"
              element={
                <MainLayout>
                  <CatalogPage />
                </MainLayout>
              }
            />

            <Route
              path="/product/:productId"
              element={
                <MainLayout>
                  <ProductPage />
                </MainLayout>
              }
            />

            <Route
              path="/search"
              element={
                <MainLayout>
                  <CatalogPage />
                </MainLayout>
              }
            />

            {/* Rotas adicionais para produtos */}
            <Route
              path="/produtos"
              element={
                <MainLayout>
                  <CatalogPage />
                </MainLayout>
              }
            />

            <Route
              path="/categoria/:slug"
              element={
                <MainLayout>
                  <CatalogPage />
                </MainLayout>
              }
            />

            <Route
              path="/produto/:id"
              element={
                <MainLayout>
                  <ProductPage />
                </MainLayout>
              }
            />

            {/* Rota específica para EAN */}
            <Route
              path="/produto/ean/:ean"
              element={
                <MainLayout>
                  <ProductPage />
                </MainLayout>
              }
            />

            {/* Rota alternativa para product */}
            <Route
              path="/product/:id"
              element={
                <MainLayout>
                  <ProductPage />
                </MainLayout>
              }
            />

            {/* Demonstração de Variações */}
            <Route
              path="/demo/variations"
              element={
                <MainLayout>
                  <VariationsDemo />
                </MainLayout>
              }
            />

            {/* ===== ROTAS DE AUTENTICAÇÃO ===== */}
            
            <Route
              path="/login"
              element={
                <AuthLayout>
                  <LoginPage />
                </AuthLayout>
              }
            />

            <Route
              path="/register"
              element={
                <AuthLayout>
                  <RegisterPage />
                </AuthLayout>
              }
            />

            {/* ===== ROTAS PROTEGIDAS ===== */}
            
            {/* Carrinho */}
            <Route
              path="/cart"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <CartPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            {/* Checkout */}
            <Route
              path="/checkout"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <CheckoutPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            {/* Perfil */}
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <MainLayout>
                      <ProfilePage />
                    </MainLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <MainLayout>
                    <SettingsPage />
                  </MainLayout>
                }
              />

            {/* Pedidos */}
            <Route
              path="/orders"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <OrdersPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/orders/:orderId"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <OrderDetailsPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            {/* ===== ROTAS DE ERRO ===== */}
            
            <Route path="/404" element={<NotFoundPage />} />
            <Route path="*" element={<Navigate to="/404" replace />} />
          </Routes>

          {/* ===== COMPONENTES GLOBAIS ===== */}
          
          {/* Toast Notifications */}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: 'var(--color-secondary-800)',
                color: 'var(--color-secondary-100)',
                border: '1px solid var(--color-secondary-700)',
                borderRadius: '0.75rem',
                fontSize: '0.875rem',
                fontWeight: '500',
              },
              success: {
                iconTheme: {
                  primary: 'var(--color-primary-500)',
                  secondary: 'var(--color-secondary-100)',
                },
              },
              error: {
                iconTheme: {
                  primary: '#ef4444',
                  secondary: 'var(--color-secondary-100)',
                },
              },
            }}
          />
        </div>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
