import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { toast } from 'react-hot-toast';
import axios from 'axios';

// Configuração da API Allon
const allonApi = axios.create({
  baseURL: 'https://api.allon.cloud/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'all-token': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZGFwbGljYWNhbyI6IjE5IiwiY2hhdmVfMSI6IjA2YTAzZDQwLWEzMTktMTFmMC1hYWM1LTRiMWMxMGUzYjc2NCIsImNoYXZlXzIiOiJlZjNkM2QwZC05MDU0LTQ2MjAtYWZlNi1lNmZlYjVjY2E0ODAiLCJpYXQiOjE3NTk3OTg4MzJ9.dLvxP4eijVcdSKXEB7xxmNbOw5mSFATte4Bhp-_74_M',
  },
});

// Interceptor para adicionar token de autenticação
allonApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor para tratamento de erros
allonApi.interceptors.response.use(
  (response) => response,
  (error) => {
    const { response } = error;
    console.error('Allon API Error:', {
      status: response?.status,
      data: response?.data,
      url: error.config?.url,
      method: error.config?.method,
    });
    return Promise.reject(error);
  }
);

const useUserStore = create(
  persist(
    (set, get) => ({
      // ===== ESTADO =====
      profile: {
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        phone2: '',
        cpf: '',
        birthDate: '',
        gender: '',
        avatar: null,
      },
      addresses: [],
      cards: [],
      defaultAddressId: null,
      defaultCardId: null,
      isLoading: false,
      error: null,
      lastSync: null,

      // ===== AÇÕES DE PERFIL =====

      // Buscar perfil do servidor (API Allon)
      fetchProfile: async () => {
        const token = localStorage.getItem('auth_token');
        if (!token) {
          console.log('Sem token de autenticação, pulando busca de perfil');
          return { success: false, error: 'Não autenticado' };
        }

        set({ isLoading: true, error: null });
        
        try {
          const response = await allonApi.get('/store/customer', {
            params: { store_code: 'htorres' }
          });
          const data = response.data;
          
          // Mapear dados da API para o formato do store
          const nameParts = (data.nome || '').split(' ');
          const firstName = nameParts[0] || '';
          const lastName = nameParts.slice(1).join(' ') || '';
          
          const profile = {
            firstName,
            lastName,
            email: data.email || '',
            phone: data.telefone1 || '',
            phone2: data.telefone2 || '',
            cpf: data.cpf || '',
            birthDate: data.dtnascimento ? new Date(data.dtnascimento).toISOString().split('T')[0] : '',
            gender: data.sexo || '',
            avatar: null,
          };
          
          set({ 
            profile,
            lastSync: new Date().toISOString(),
            isLoading: false 
          });
          
          return { success: true, data: profile };
        } catch (error) {
          const errorMessage = error.response?.data?.message || error.message || 'Erro ao buscar perfil';
          set({ isLoading: false, error: errorMessage });
          console.error('Erro ao buscar perfil:', error);
          return { success: false, error: errorMessage };
        }
      },

      // Atualizar perfil do usuário (API Allon)
      updateProfile: async (profileData) => {
        set({ isLoading: true, error: null });
        
        try {
          // Validações básicas
          if (profileData.email && !isValidEmail(profileData.email)) {
            throw new Error('Email inválido');
          }
          
          if (profileData.cpf && !isValidCPF(profileData.cpf)) {
            throw new Error('CPF inválido');
          }
          
          if (profileData.phone && !isValidPhone(profileData.phone)) {
            throw new Error('Telefone inválido');
          }

          // Preparar payload para API Allon
          const payload = {
            telefone1: profileData.phone || '',
            telefone2: profileData.phone2 || '',
            dtnascimento: profileData.birthDate || null,
            sexo: profileData.gender || '',
            email: profileData.email || '',
          };

          // Atualizar na API Allon
          const response = await allonApi.put('/store/customer', payload, {
            params: { store_code: 'htorres' }
          });
          const data = response.data;
          
          // Mapear resposta da API
          const nameParts = (data.nome || '').split(' ');
          const updatedProfile = {
            firstName: nameParts[0] || '',
            lastName: nameParts.slice(1).join(' ') || '',
            email: data.email || '',
            phone: data.telefone1 || '',
            phone2: data.telefone2 || '',
            cpf: data.cpf || '',
            birthDate: data.dtnascimento ? new Date(data.dtnascimento).toISOString().split('T')[0] : '',
            gender: data.sexo || '',
            avatar: null,
          };
          
          set({ 
            profile: updatedProfile, 
            lastSync: new Date().toISOString(), 
            isLoading: false 
          });
          
          // Atualizar também no authStore
          const authStore = require('./authStore').default;
          authStore.getState().updateUser({
            name: data.nome,
            firstName: updatedProfile.firstName,
            lastName: updatedProfile.lastName,
            email: data.email,
            phone: data.telefone1,
            cpf: data.cpf,
            birthDate: data.dtnascimento,
            gender: data.sexo,
          });
          
          toast.success('Perfil atualizado com sucesso!');
          return { success: true, data: updatedProfile };
        } catch (error) {
          const errorMessage = error.response?.data?.message || error.message || 'Erro ao atualizar perfil';
          set({ isLoading: false, error: errorMessage });
          toast.error(errorMessage);
          return { success: false, error: errorMessage };
        }
      },

      // ===== AÇÕES DE ENDEREÇOS =====

      // Buscar endereços (API Allon)
      fetchAddresses: async () => {
        const token = localStorage.getItem('auth_token');
        if (!token) {
          console.log('Sem token de autenticação, pulando busca de endereços');
          return { success: false, error: 'Não autenticado' };
        }

        set({ isLoading: true, error: null });
        
        try {
          const response = await allonApi.get('/store/customer/address', {
            params: { store_code: 'htorres' }
          });
          
          const addresses = (response.data || []).map(addr => ({
            id: addr.idclienteendereco?.toString(),
            name: addr.nome || 'Endereço',
            zipCode: addr.complete_address?.cep || addr.cep || '',
            street: addr.complete_address?.rua?.completo || addr.logradouro || '',
            number: addr.numero || '',
            complement: addr.complemento || '',
            neighborhood: addr.complete_address?.bairro?.completo || addr.bairro || '',
            city: addr.complete_address?.cidade?.completo || addr.localidade || '',
            state: addr.complete_address?.estado?.curto || addr.uf || '',
            isDefault: addr.favorite_address || false,
            reference: addr.referencia || '',
            lat: addr.lat || null,
            lng: addr.lng || null,
          }));
          
          const defaultAddress = addresses.find(addr => addr.isDefault);
          
          set({ 
            addresses,
            defaultAddressId: defaultAddress?.id || null,
            lastSync: new Date().toISOString(),
            isLoading: false 
          });
          
          return { success: true, data: addresses };
        } catch (error) {
          const errorMessage = error.response?.data?.message || error.message || 'Erro ao buscar endereços';
          set({ isLoading: false, error: errorMessage });
          console.error('Erro ao buscar endereços:', error);
          return { success: false, error: errorMessage };
        }
      },

      // Buscar endereço por CEP (API Allon)
      fetchAddressByCep: async (cep) => {
        try {
          const cleanCep = cep.replace(/\D/g, '');
          
          if (!isValidZipCode(cleanCep)) {
            throw new Error('CEP inválido');
          }

          const response = await allonApi.get(`/store/address/${cleanCep}`, {
            params: { store_code: 'htorres' }
          });
          
          if (!response.data) {
            throw new Error('CEP não encontrado');
          }

          const data = response.data;

          return {
            success: true,
            data: {
              zipCode: data.cep || cleanCep,
              street: data.rua || data.logradouro || '',
              neighborhood: data.bairro || '',
              city: data.cidade || data.localidade || '',
              state: data.estado || data.uf || '',
              complement: data.complemento || '',
            }
          };
        } catch (error) {
          const errorMessage = error.response?.data?.message || error.message || 'Erro ao buscar CEP';
          toast.error(errorMessage);
          return { success: false, error: errorMessage };
        }
      },

      // Adicionar endereço (API Allon - fallback local)
      addAddress: async (addressData) => {
        set({ isLoading: true, error: null });
        
        try {
          // Validações básicas
          if (!addressData.zipCode || !addressData.street || !addressData.number || !addressData.city || !addressData.state) {
            throw new Error('Preencha todos os campos obrigatórios');
          }
          
          if (!isValidZipCode(addressData.zipCode)) {
            throw new Error('CEP inválido');
          }

          // TODO: Implementar POST na API Allon quando endpoint estiver disponível
          // Por enquanto, adicionar localmente e sincronizar depois
          
          const newAddress = {
            id: Date.now().toString(),
            ...addressData,
            isDefault: addressData.isDefault || get().addresses.length === 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };

          // Se este endereço for definido como padrão, remover padrão dos outros
          let currentAddresses = get().addresses;
          if (newAddress.isDefault) {
            currentAddresses = currentAddresses.map(addr => ({
              ...addr,
              isDefault: false
            }));
          }

          const updatedAddresses = [...currentAddresses, newAddress];
          const defaultAddressId = newAddress.isDefault ? newAddress.id : get().defaultAddressId;
          
          set({ 
            addresses: updatedAddresses, 
            defaultAddressId,
            lastSync: new Date().toISOString(),
            isLoading: false 
          });
          
          toast.success('Endereço adicionado com sucesso!');
          return { success: true, address: newAddress };
        } catch (error) {
          set({ isLoading: false, error: error.message });
          toast.error(error.message);
          return { success: false, error: error.message };
        }
      },

      // Atualizar endereço (LOCAL - sem API)
      updateAddress: async (addressId, addressData) => {
        set({ isLoading: true, error: null });
        
        try {
          const currentAddresses = get().addresses;
          const addressIndex = currentAddresses.findIndex(addr => addr.id === addressId);
          
          if (addressIndex === -1) {
            throw new Error('Endereço não encontrado');
          }

          // Validações básicas
          if (!addressData.zipCode || !addressData.street || !addressData.number || !addressData.city || !addressData.state) {
            throw new Error('Preencha todos os campos obrigatórios');
          }
          
          if (!isValidZipCode(addressData.zipCode)) {
            throw new Error('CEP inválido');
          }

          const updatedAddress = {
            ...currentAddresses[addressIndex],
            ...addressData,
            updatedAt: new Date().toISOString(),
          };

          const updatedAddresses = [...currentAddresses];
          updatedAddresses[addressIndex] = updatedAddress;
          
          set({ 
            addresses: updatedAddresses, 
            lastSync: new Date().toISOString(),
            isLoading: false 
          });
          
          toast.success('Endereço atualizado com sucesso!');
          return { success: true, address: updatedAddress };
        } catch (error) {
          set({ isLoading: false, error: error.message });
          toast.error(error.message);
          return { success: false, error: error.message };
        }
      },

      // Remover endereço (LOCAL - sem API)
      removeAddress: async (addressId) => {
        set({ isLoading: true, error: null });
        
        try {
          const currentAddresses = get().addresses;
          const addressToRemove = currentAddresses.find(addr => addr.id === addressId);
          
          if (!addressToRemove) {
            throw new Error('Endereço não encontrado');
          }

          // Se é o endereço padrão, definir outro como padrão
          let newDefaultAddressId = get().defaultAddressId;
          let updatedAddresses = currentAddresses.filter(addr => addr.id !== addressId);
          
          if (addressToRemove.isDefault && updatedAddresses.length > 0) {
            updatedAddresses[0] = { ...updatedAddresses[0], isDefault: true };
            newDefaultAddressId = updatedAddresses[0].id;
          } else if (updatedAddresses.length === 0) {
            newDefaultAddressId = null;
          }
          
          set({ 
            addresses: updatedAddresses, 
            defaultAddressId: newDefaultAddressId,
            lastSync: new Date().toISOString(),
            isLoading: false 
          });
          
          toast.success('Endereço removido com sucesso!');
          return { success: true };
        } catch (error) {
          set({ isLoading: false, error: error.message });
          toast.error(error.message);
          return { success: false, error: error.message };
        }
      },

      // Definir endereço padrão (LOCAL - sem API)
      setDefaultAddress: async (addressId) => {
        set({ isLoading: true, error: null });
        
        try {
          const currentAddresses = get().addresses;
          const addressIndex = currentAddresses.findIndex(addr => addr.id === addressId);
          
          if (addressIndex === -1) {
            throw new Error('Endereço não encontrado');
          }

          // Remover padrão de todos os endereços
          const updatedAddresses = currentAddresses.map(addr => ({
            ...addr,
            isDefault: addr.id === addressId
          }));
          
          set({ 
            addresses: updatedAddresses, 
            defaultAddressId: addressId,
            lastSync: new Date().toISOString(),
            isLoading: false 
          });
          
          toast.success('Endereço padrão alterado com sucesso!');
          return { success: true };
        } catch (error) {
          set({ isLoading: false, error: error.message });
          toast.error(error.message);
          return { success: false, error: error.message };
        }
      },

      // ===== AÇÕES DE CARTÕES =====

      // Buscar cartões (API Allon)
      fetchCards: async () => {
        // Verificar se há token antes de fazer a chamada
        const token = localStorage.getItem('auth_token');
        if (!token) {
          console.log('Sem token de autenticação, pulando busca de cartões');
          return { success: false, error: 'Não autenticado' };
        }

        set({ isLoading: true, error: null });
        
        try {
          const storeCode = localStorage.getItem('store_code') || '1';
          
          const response = await allonApi.get('/store/customer/cards', {
            params: { 
              verificado: true,
              store_code: 'htorres'
            }
          });
          
          const cards = response.data || [];
          const defaultCard = cards.find(c => c.ativo);
          
          set({ 
            cards, 
            defaultCardId: defaultCard?.idclientecartao || null,
            lastSync: new Date().toISOString(),
            isLoading: false 
          });
          
          return { success: true, data: cards };
        } catch (error) {
          set({ isLoading: false, error: error.message });
          console.warn('Erro ao buscar cartões:', error.message);
          return { success: false, error: error.message };
        }
      },

      // Definir cartão padrão
      setDefaultCard: async (cardId) => {
        set({ isLoading: true, error: null });
        
        try {
          const currentCards = get().cards;
          const cardIndex = currentCards.findIndex(card => card.id === cardId);
          
          if (cardIndex === -1) {
            throw new Error('Cartão não encontrado');
          }

          // Remover padrão de todos os cartões
          const updatedCards = currentCards.map(card => ({
            ...card,
            isDefault: card.id === cardId
          }));
          
          set({ 
            cards: updatedCards,
            defaultCardId: cardId,
            lastSync: new Date().toISOString(),
            isLoading: false 
          });
          
          toast.success('Cartão padrão alterado com sucesso!');
          return { success: true };
        } catch (error) {
          set({ isLoading: false, error: error.message });
          toast.error(error.message);
          return { success: false, error: error.message };
        }
      },

      // Adicionar cartão (LOCAL - preparado para API Allon)
      addCard: async (cardData) => {
        set({ isLoading: true, error: null });
        
        try {
          // Validações básicas
          if (!cardData.cardNumber || !cardData.cardholderName || !cardData.expiryDate || !cardData.cvv) {
            throw new Error('Preencha todos os campos obrigatórios');
          }
          
          // Validar número do cartão
          if (!isValidCardNumber(cardData.cardNumber)) {
            throw new Error('Número do cartão inválido');
          }
          
          // Validar data de validade
          if (!isValidExpiryDate(cardData.expiryDate)) {
            throw new Error('Data de validade inválida ou expirada');
          }
          
          // Validar CVV
          if (!isValidCVV(cardData.cvv)) {
            throw new Error('CVV inválido');
          }

          // Adicionar apenas localmente (preparado para API Allon)
          const cardNumber = cardData.cardNumber.replace(/\s/g, '');
          const lastFourDigits = cardNumber.slice(-4);
          const cardBrand = detectCardBrand(cardNumber);
          
          const newCard = {
            id: Date.now().toString(),
            cardholderName: cardData.cardholderName.toUpperCase(),
            cardNumber: cardNumber, // Será criptografado quando integrar com API
            lastFourDigits: lastFourDigits,
            cardBrand: cardBrand,
            expiryDate: cardData.expiryDate,
            cvv: cardData.cvv, // Será removido após validação quando integrar com API
            nickname: cardData.nickname || `${cardBrand} •••• ${lastFourDigits}`,
            isDefault: cardData.isDefault || get().cards.length === 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };

          // Se este cartão for definido como padrão, remover padrão dos outros
          let currentCards = get().cards;
          if (newCard.isDefault) {
            currentCards = currentCards.map(card => ({
              ...card,
              isDefault: false
            }));
          }

          const updatedCards = [...currentCards, newCard];
          const defaultCardId = newCard.isDefault ? newCard.id : get().defaultCardId;
          
          set({ 
            cards: updatedCards, 
            defaultCardId,
            lastSync: new Date().toISOString(),
            isLoading: false 
          });
          
          toast.success('Cartão adicionado com sucesso!');
          return { success: true, card: newCard };
        } catch (error) {
          set({ isLoading: false, error: error.message });
          toast.error(error.message);
          return { success: false, error: error.message };
        }
      },

      // Atualizar cartão (LOCAL - preparado para API Allon)
      updateCard: async (cardId, cardData) => {
        set({ isLoading: true, error: null });
        
        try {
          const currentCards = get().cards;
          const cardIndex = currentCards.findIndex(card => card.id === cardId);
          
          if (cardIndex === -1) {
            throw new Error('Cartão não encontrado');
          }

          // Validações básicas para campos alteráveis
          if (cardData.expiryDate && !isValidExpiryDate(cardData.expiryDate)) {
            throw new Error('Data de validade inválida ou expirada');
          }

          const updatedCard = {
            ...currentCards[cardIndex],
            nickname: cardData.nickname || currentCards[cardIndex].nickname,
            expiryDate: cardData.expiryDate || currentCards[cardIndex].expiryDate,
            updatedAt: new Date().toISOString(),
          };

          const updatedCards = [...currentCards];
          updatedCards[cardIndex] = updatedCard;
          
          set({ 
            cards: updatedCards, 
            lastSync: new Date().toISOString(),
            isLoading: false 
          });
          
          toast.success('Cartão atualizado com sucesso!');
          return { success: true, card: updatedCard };
        } catch (error) {
          set({ isLoading: false, error: error.message });
          toast.error(error.message);
          return { success: false, error: error.message };
        }
      },

      // Remover cartão (LOCAL - preparado para API Allon)
      removeCard: async (cardId) => {
        set({ isLoading: true, error: null });
        
        try {
          const currentCards = get().cards;
          const cardToRemove = currentCards.find(card => card.id === cardId);
          
          if (!cardToRemove) {
            throw new Error('Cartão não encontrado');
          }

          // Se é o cartão padrão, definir outro como padrão
          let newDefaultCardId = get().defaultCardId;
          let updatedCards = currentCards.filter(card => card.id !== cardId);
          
          if (cardToRemove.isDefault && updatedCards.length > 0) {
            updatedCards[0] = { ...updatedCards[0], isDefault: true };
            newDefaultCardId = updatedCards[0].id;
          } else if (updatedCards.length === 0) {
            newDefaultCardId = null;
          }
          
          set({ 
            cards: updatedCards, 
            defaultCardId: newDefaultCardId,
            lastSync: new Date().toISOString(),
            isLoading: false 
          });
          
          toast.success('Cartão removido com sucesso!');
          return { success: true };
        } catch (error) {
          set({ isLoading: false, error: error.message });
          toast.error(error.message);
          return { success: false, error: error.message };
        }
      },

      // ===== UTILITÁRIOS =====

      // Sincronizar todos os dados
      syncAll: async () => {
        // Verificar se há token antes de sincronizar
        const token = localStorage.getItem('auth_token');
        if (!token) {
          console.log('Sem token de autenticação, pulando sincronização');
          return { success: false, error: 'Não autenticado' };
        }

        try {
          await Promise.all([
            get().fetchProfile(),
            get().fetchAddresses(),
            get().fetchCards(),
          ]);
          return { success: true };
        } catch (error) {
          console.warn('Erro ao sincronizar dados:', error.message);
          return { success: false, error: error.message };
        }
      },

      // Obter endereço padrão
      getDefaultAddress: () => {
        const addresses = get().addresses;
        return addresses.find(addr => addr.isDefault) || addresses[0] || null;
      },

      // Obter endereço por ID
      getAddressById: (addressId) => {
        const addresses = get().addresses;
        return addresses.find(addr => addr.id === addressId) || null;
      },

      // Verificar se tem endereços
      hasAddresses: () => {
        return get().addresses.length > 0;
      },

      // Obter cartão padrão
      getDefaultCard: () => {
        const cards = get().cards;
        return cards.find(card => card.idclientecartao === get().defaultCardId) || cards[0] || null;
      },

      // Obter cartão por ID
      getCardById: (cardId) => {
        const cards = get().cards;
        return cards.find(card => card.idclientecartao === cardId) || null;
      },

      // Verificar se tem cartões
      hasCards: () => {
        return get().cards.length > 0;
      },

      // Verificar se dados estão atualizados (últimos 5 minutos)
      isDataFresh: () => {
        const lastSync = get().lastSync;
        if (!lastSync) return false;
        
        const fiveMinutes = 5 * 60 * 1000;
        const lastSyncTime = new Date(lastSync).getTime();
        const now = new Date().getTime();
        
        return (now - lastSyncTime) < fiveMinutes;
      },

      // Limpar erro
      clearError: () => {
        set({ error: null });
      },

      // Resetar store
      reset: () => {
        set({
          profile: {
            firstName: '',
            lastName: '',
            email: '',
            phone: '',
            phone2: '',
            cpf: '',
            birthDate: '',
            gender: '',
            avatar: null,
          },
          addresses: [],
          cards: [],
          defaultAddressId: null,
          defaultCardId: null,
          isLoading: false,
          error: null,
          lastSync: null,
        });
      },
    }),
    {
      name: 'user-storage',
      partialize: (state) => ({
        profile: state.profile,
        addresses: state.addresses,
        cards: state.cards,
        defaultAddressId: state.defaultAddressId,
        defaultCardId: state.defaultCardId,
        lastSync: state.lastSync,
      }),
    }
  )
);

// ===== FUNÇÕES DE VALIDAÇÃO =====

const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const isValidCPF = (cpf) => {
  // Remove caracteres não numéricos
  const cleanCPF = cpf.replace(/\D/g, '');
  
  // Verifica se tem 11 dígitos
  if (cleanCPF.length !== 11) return false;
  
  // Verifica se não são todos iguais
  if (/^(\d)\1{10}$/.test(cleanCPF)) return false;
  
  // Validação do algoritmo do CPF
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(cleanCPF.charAt(i)) * (10 - i);
  }
  let remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(cleanCPF.charAt(9))) return false;
  
  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(cleanCPF.charAt(i)) * (11 - i);
  }
  remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(cleanCPF.charAt(10))) return false;
  
  return true;
};

const isValidPhone = (phone) => {
  const cleanPhone = phone.replace(/\D/g, '');
  return cleanPhone.length >= 10 && cleanPhone.length <= 11;
};

const isValidZipCode = (zipCode) => {
  const cleanZipCode = zipCode.replace(/\D/g, '');
  return cleanZipCode.length === 8;
};

// Validar número do cartão (Algoritmo de Luhn)
const isValidCardNumber = (cardNumber) => {
  const cleanNumber = cardNumber.replace(/\s/g, '');
  
  // Verificar se tem apenas números
  if (!/^\d+$/.test(cleanNumber)) return false;
  
  // Verificar tamanho (13-19 dígitos)
  if (cleanNumber.length < 13 || cleanNumber.length > 19) return false;
  
  // Algoritmo de Luhn
  let sum = 0;
  let isEven = false;
  
  for (let i = cleanNumber.length - 1; i >= 0; i--) {
    let digit = parseInt(cleanNumber.charAt(i));
    
    if (isEven) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    
    sum += digit;
    isEven = !isEven;
  }
  
  return sum % 10 === 0;
};

// Validar data de validade
const isValidExpiryDate = (expiryDate) => {
  // Formato esperado: MM/YY ou MM/YYYY
  const regex = /^(0[1-9]|1[0-2])\/(\d{2}|\d{4})$/;
  
  if (!regex.test(expiryDate)) return false;
  
  const [month, year] = expiryDate.split('/');
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;
  
  // Converter ano de 2 dígitos para 4 dígitos
  const fullYear = year.length === 2 ? parseInt(`20${year}`) : parseInt(year);
  const numMonth = parseInt(month);
  
  // Verificar se não está expirado
  if (fullYear < currentYear) return false;
  if (fullYear === currentYear && numMonth < currentMonth) return false;
  
  // Verificar se não está muito no futuro (mais de 20 anos)
  if (fullYear > currentYear + 20) return false;
  
  return true;
};

// Validar CVV
const isValidCVV = (cvv) => {
  const cleanCVV = cvv.replace(/\D/g, '');
  return cleanCVV.length === 3 || cleanCVV.length === 4;
};

// Detectar bandeira do cartão
const detectCardBrand = (cardNumber) => {
  const cleanNumber = cardNumber.replace(/\s/g, '');
  
  // Visa
  if (/^4/.test(cleanNumber)) {
    return 'Visa';
  }
  
  // Mastercard
  if (/^5[1-5]/.test(cleanNumber) || /^2[2-7]/.test(cleanNumber)) {
    return 'Mastercard';
  }
  
  // American Express
  if (/^3[47]/.test(cleanNumber)) {
    return 'American Express';
  }
  
  // Diners Club
  if (/^3(?:0[0-5]|[68])/.test(cleanNumber)) {
    return 'Diners Club';
  }
  
  // Discover
  if (/^6(?:011|5)/.test(cleanNumber)) {
    return 'Discover';
  }
  
  // JCB
  if (/^(?:2131|1800|35)/.test(cleanNumber)) {
    return 'JCB';
  }
  
  // Elo
  if (/^(4011|4312|4389|4514|4576|5041|5066|5067|6277|6362|6363|6504|6505|6516|6550)/.test(cleanNumber)) {
    return 'Elo';
  }
  
  // Hipercard
  if (/^(38|60)/.test(cleanNumber)) {
    return 'Hipercard';
  }
  
  return 'Desconhecida';
};

export default useUserStore;
