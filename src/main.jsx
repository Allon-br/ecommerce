import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import '@styles/globals.css';

// Configurações globais
if (import.meta.env.DEV) {
  // Logs de desenvolvimento
  console.log('🚀 E-commerce Frontend iniciado em modo desenvolvimento');
  console.log('📡 API Base URL:', import.meta.env.VITE_API_BASE_URL || '/api');
}

// Configurar Service Worker (PWA)
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        console.log('SW registered: ', registration);
      })
      .catch((registrationError) => {
        console.log('SW registration failed: ', registrationError);
      });
  });
}

// Configurar meta tags dinâmicas
const updateMetaTags = () => {
  // Theme color para mobile
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (!metaThemeColor) {
    const meta = document.createElement('meta');
    meta.name = 'theme-color';
    meta.content = '#ffffff';
    document.head.appendChild(meta);
  }

  // Viewport para mobile
  const metaViewport = document.querySelector('meta[name="viewport"]');
  if (!metaViewport) {
    const meta = document.createElement('meta');
    meta.name = 'viewport';
    meta.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no';
    document.head.appendChild(meta);
  }
};

updateMetaTags();

// Renderizar aplicação
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
