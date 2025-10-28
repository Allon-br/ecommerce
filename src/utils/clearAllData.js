// Utilitário para limpar todos os dados armazenados localmente

export const clearAllData = async () => {
  try {
    // 1. Limpar localStorage
    localStorage.clear();
    console.log('✅ localStorage limpo');

    // 2. Limpar sessionStorage
    sessionStorage.clear();
    console.log('✅ sessionStorage limpo');

    // 3. Limpar cookies (se houver)
    document.cookie.split(";").forEach((c) => {
      document.cookie = c
        .replace(/^ +/, "")
        .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
    });
    console.log('✅ Cookies limpos');

    // 4. Limpar cache do service worker (se houver)
    if ('caches' in window) {
      const cacheNames = await caches.keys();
      await Promise.all(cacheNames.map(name => caches.delete(name)));
      console.log('✅ Cache limpo');
    }

    console.log('🎉 Todos os dados foram limpos com sucesso!');
    return { success: true, message: 'Todos os dados foram limpos!' };
  } catch (error) {
    console.error('❌ Erro ao limpar dados:', error);
    return { success: false, error: error.message };
  }
};

// Função para limpar apenas dados de autenticação
export const clearAuthData = () => {
  localStorage.removeItem('auth_token');
  localStorage.removeItem('auth-storage');
  localStorage.removeItem('user-storage');
  sessionStorage.removeItem('auth_token');
  console.log('✅ Dados de autenticação limpos');
};

// Função para limpar apenas carrinho
export const clearCartData = () => {
  localStorage.removeItem('cart-storage');
  console.log('✅ Dados do carrinho limpos');
};

// Função para limpar apenas perfil do usuário
export const clearUserData = () => {
  localStorage.removeItem('user-storage');
  console.log('✅ Dados do usuário limpos');
};

// Função para resetar a aplicação completamente
export const resetApp = async () => {
  await clearAllData();
  window.location.href = '/';
};


