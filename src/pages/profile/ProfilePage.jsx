import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  UserIcon,
  MapPinIcon,
  PencilIcon,
  CheckIcon,
  XMarkIcon,
  PlusIcon,
  TrashIcon,
  StarIcon,
  PhoneIcon,
  EnvelopeIcon,
  CalendarIcon,
  IdentificationIcon
} from '@heroicons/react/24/outline';
import useUserStore from '@stores/userStore';
import useAuthStore from '@stores/authStore';
import LoadingSpinner from '@components/ui/LoadingSpinner';

const ProfilePage = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [showCardForm, setShowCardForm] = useState(false);
  const [isLoadingCep, setIsLoadingCep] = useState(false);

  const { user } = useAuthStore();
  const {
    profile,
    addresses,
    cards,
    defaultAddressId,
    defaultCardId,
    isLoading,
    fetchProfile,
    updateProfile,
    addAddress,
    updateAddress,
    removeAddress,
    setDefaultAddress,
    getDefaultAddress,
    hasAddresses,
    fetchAddressByCep,
    fetchCards,
    setDefaultCard,
    hasCards,
    addCard,
    updateCard,
    removeCard,
    syncAll,
    isDataFresh
  } = useUserStore();

  // Estados do formulário de perfil
  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    cpf: '',
    birthDate: '',
    gender: '',
  });

  // Estados do formulário de endereço
  const [addressForm, setAddressForm] = useState({
    name: '',
    zipCode: '',
    street: '',
    number: '',
    complement: '',
    neighborhood: '',
    city: '',
    state: '',
    isDefault: false,
  });

  // Estados do formulário de cartão
  const [cardForm, setCardForm] = useState({
    cardNumber: '',
    cardholderName: '',
    expiryDate: '',
    cvv: '',
    nickname: '',
    isDefault: false,
  });

  // Remover sincronização automática - usuário usa dados locais
  // Se quiser sincronizar, pode adicionar um botão "Atualizar" na interface

  useEffect(() => {
    // Inicializar formulário de perfil com dados do perfil ou usuário
    const source = profile.email ? profile : user;
    if (source) {
      setProfileForm({
        firstName: profile.firstName || source.firstName || source.name?.split(' ')[0] || '',
        lastName: profile.lastName || source.lastName || source.name?.split(' ').slice(1).join(' ') || '',
        email: profile.email || source.email || '',
        phone: profile.phone || source.phone || '',
        phone2: profile.phone2 || '',
        cpf: profile.cpf || source.cpf || '',
        birthDate: profile.birthDate || source.birthDate || '',
        gender: profile.gender || source.gender || '',
      });
    }
  }, [user, profile]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    const result = await updateProfile(profileForm);
    if (result.success) {
      setIsEditingProfile(false);
    }
  };

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    const result = editingAddressId 
      ? await updateAddress(editingAddressId, addressForm)
      : await addAddress(addressForm);
    
    if (result.success) {
      setShowAddressForm(false);
      setIsEditingAddress(false);
      setEditingAddressId(null);
      setAddressForm({
        name: '',
        zipCode: '',
        street: '',
        number: '',
        complement: '',
        neighborhood: '',
        city: '',
        state: '',
        isDefault: false,
      });
    }
  };

  const handleEditAddress = (address) => {
    setAddressForm({
      name: address.name || '',
      zipCode: address.zipCode || '',
      street: address.street || '',
      number: address.number || '',
      complement: address.complement || '',
      neighborhood: address.neighborhood || '',
      city: address.city || '',
      state: address.state || '',
      isDefault: address.isDefault || false,
    });
    setEditingAddressId(address.id);
    setIsEditingAddress(true);
    setShowAddressForm(true);
  };

  const handleDeleteAddress = async (addressId) => {
    if (window.confirm('Tem certeza que deseja remover este endereço?')) {
      await removeAddress(addressId);
    }
  };

  const handleSetDefaultAddress = async (addressId) => {
    await setDefaultAddress(addressId);
  };

  const handleCepBlur = async (cep) => {
    if (cep && cep.replace(/\D/g, '').length === 8) {
      setIsLoadingCep(true);
      const result = await fetchAddressByCep(cep);
      setIsLoadingCep(false);
      
      if (result.success) {
        setAddressForm({
          ...addressForm,
          zipCode: result.data.zipCode,
          street: result.data.street,
          neighborhood: result.data.neighborhood,
          city: result.data.city,
          state: result.data.state,
          complement: result.data.complement || addressForm.complement,
        });
      }
    }
  };

  // Funções de manipulação de cartão
  const handleCardSubmit = async (e) => {
    e.preventDefault();
    const result = await addCard(cardForm);
    
    if (result.success) {
      setShowCardForm(false);
      setCardForm({
        cardNumber: '',
        cardholderName: '',
        expiryDate: '',
        cvv: '',
        nickname: '',
        isDefault: false,
      });
    }
  };

  const handleRemoveCard = async (cardId) => {
    if (window.confirm('Tem certeza que deseja remover este cartão?')) {
      await removeCard(cardId);
    }
  };

  const formatCardNumber = (value) => {
    const cleaned = value.replace(/\s/g, '');
    const match = cleaned.match(/.{1,4}/g);
    return match ? match.join(' ') : cleaned;
  };

  const formatExpiryDate = (value) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.length >= 2) {
      return cleaned.slice(0, 2) + '/' + cleaned.slice(2, 4);
    }
    return cleaned;
  };

  const formatPhone = (phone) => {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 11) {
      return cleaned.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    } else if (cleaned.length === 10) {
      return cleaned.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
    }
    return phone;
  };

  const formatCPF = (cpf) => {
    const cleaned = cpf.replace(/\D/g, '');
    return cleaned.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  };

  const formatZipCode = (zipCode) => {
    const cleaned = zipCode.replace(/\D/g, '');
    return cleaned.replace(/(\d{5})(\d{3})/, '$1-$2');
  };

  const tabs = [
    { id: 'profile', name: 'Dados Pessoais', icon: UserIcon },
    { id: 'addresses', name: 'Endereços', icon: MapPinIcon },
    { id: 'cards', name: 'Cartões', icon: IdentificationIcon },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-secondary-50 dark:bg-secondary-900">
        <div className="container-app py-8">
          <div className="text-center py-20">
            <LoadingSpinner size="lg" />
            <p className="mt-4 text-secondary-600 dark:text-secondary-400">
              Carregando perfil...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-900">
      <div className="container-app py-4 sm:py-8 px-4 sm:px-6">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-secondary-900 dark:text-secondary-100 mb-2">
            Meu Perfil
          </h1>
          <p className="text-sm sm:text-base text-secondary-600 dark:text-secondary-400">
            Gerencie suas informações pessoais e endereços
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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              {activeTab === 'profile' && (
                <motion.div
                  key="profile"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="card p-4 sm:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-3">
                      <h2 className="text-lg sm:text-xl font-semibold text-secondary-900 dark:text-secondary-100">
                        Dados Pessoais
                      </h2>
                      {!isEditingProfile && (
                        <button
                          onClick={() => setIsEditingProfile(true)}
                          className="btn-secondary flex items-center justify-center space-x-2 text-sm sm:text-base"
                        >
                          <PencilIcon className="w-4 h-4" />
                          <span>Editar</span>
                        </button>
                      )}
                    </div>

                    {isEditingProfile ? (
                      <form onSubmit={handleProfileSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                              Nome *
                            </label>
                            <input
                              type="text"
                              value={profileForm.firstName}
                              onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
                              className="input-field"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                              Sobrenome *
                            </label>
                            <input
                              type="text"
                              value={profileForm.lastName}
                              onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
                              className="input-field"
                              required
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                              Email *
                            </label>
                            <input
                              type="email"
                              value={profileForm.email}
                              onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                              className="input-field"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                              Telefone
                            </label>
                            <input
                              type="tel"
                              value={profileForm.phone}
                              onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                              className="input-field"
                              placeholder="(11) 99999-9999"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                              CPF
                            </label>
                            <input
                              type="text"
                              value={profileForm.cpf}
                              onChange={(e) => setProfileForm({ ...profileForm, cpf: e.target.value })}
                              className="input-field"
                              placeholder="000.000.000-00"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                              Data de Nascimento
                            </label>
                            <input
                              type="date"
                              value={profileForm.birthDate}
                              onChange={(e) => setProfileForm({ ...profileForm, birthDate: e.target.value })}
                              className="input-field"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                            Gênero
                          </label>
                          <select
                            value={profileForm.gender}
                            onChange={(e) => setProfileForm({ ...profileForm, gender: e.target.value })}
                            className="input-field"
                          >
                            <option value="">Selecione</option>
                            <option value="masculino">Masculino</option>
                            <option value="feminino">Feminino</option>
                            <option value="outro">Outro</option>
                            <option value="prefiro_nao_informar">Prefiro não informar</option>
                          </select>
                        </div>

                        <div className="flex flex-col sm:flex-row justify-end gap-3 sm:space-x-3">
                          <button
                            type="button"
                            onClick={() => setIsEditingProfile(false)}
                            className="btn-secondary w-full sm:w-auto order-2 sm:order-1"
                          >
                            Cancelar
                          </button>
                          <button
                            type="submit"
                            className="btn-primary flex items-center justify-center space-x-2 w-full sm:w-auto order-1 sm:order-2"
                          >
                            <CheckIcon className="w-4 h-4" />
                            <span>Salvar</span>
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="flex items-center space-x-3">
                            <UserIcon className="w-5 h-5 text-secondary-400" />
                            <div>
                              <p className="text-sm text-secondary-500 dark:text-secondary-400">Nome</p>
                              <p className="font-medium text-secondary-900 dark:text-secondary-100">
                                {profile.firstName} {profile.lastName}
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-3">
                            <EnvelopeIcon className="w-5 h-5 text-secondary-400" />
                            <div>
                              <p className="text-sm text-secondary-500 dark:text-secondary-400">Email</p>
                              <p className="font-medium text-secondary-900 dark:text-secondary-100">
                                {profile.email}
                              </p>
                            </div>
                          </div>
                          
                          {profile.phone && (
                            <div className="flex items-center space-x-3">
                              <PhoneIcon className="w-5 h-5 text-secondary-400" />
                              <div>
                                <p className="text-sm text-secondary-500 dark:text-secondary-400">Telefone</p>
                                <p className="font-medium text-secondary-900 dark:text-secondary-100">
                                  {formatPhone(profile.phone)}
                                </p>
                              </div>
                            </div>
                          )}
                          
                          {profile.cpf && (
                            <div className="flex items-center space-x-3">
                              <IdentificationIcon className="w-5 h-5 text-secondary-400" />
                              <div>
                                <p className="text-sm text-secondary-500 dark:text-secondary-400">CPF</p>
                                <p className="font-medium text-secondary-900 dark:text-secondary-100">
                                  {formatCPF(profile.cpf)}
                                </p>
                              </div>
                            </div>
                          )}
                          
                          {profile.birthDate && (
                            <div className="flex items-center space-x-3">
                              <CalendarIcon className="w-5 h-5 text-secondary-400" />
                              <div>
                                <p className="text-sm text-secondary-500 dark:text-secondary-400">Data de Nascimento</p>
                                <p className="font-medium text-secondary-900 dark:text-secondary-100">
                                  {new Date(profile.birthDate).toLocaleDateString('pt-BR')}
                                </p>
                              </div>
                            </div>
                          )}
                          
                          {profile.gender && (
                            <div className="flex items-center space-x-3">
                              <UserIcon className="w-5 h-5 text-secondary-400" />
                              <div>
                                <p className="text-sm text-secondary-500 dark:text-secondary-400">Gênero</p>
                                <p className="font-medium text-secondary-900 dark:text-secondary-100 capitalize">
                                  {profile.gender.replace('_', ' ')}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {activeTab === 'addresses' && (
                <motion.div
                  key="addresses"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="space-y-4 sm:space-y-6">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <h2 className="text-lg sm:text-xl font-semibold text-secondary-900 dark:text-secondary-100">
                        Meus Endereços
                      </h2>
                      <button
                        onClick={() => setShowAddressForm(true)}
                        className="btn-primary flex items-center justify-center space-x-2 text-sm sm:text-base w-full sm:w-auto"
                      >
                        <PlusIcon className="w-4 h-4" />
                        <span>Adicionar Endereço</span>
                      </button>
                    </div>

                    {/* Addresses List */}
                    {hasAddresses() ? (
                      <div className="space-y-4">
                        {addresses.map((address) => (
                          <div key={address.id} className="card p-4 sm:p-6">
                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                              <div className="flex-1">
                                <div className="flex flex-wrap items-center gap-2 mb-2">
                                  <h3 className="font-semibold text-secondary-900 dark:text-secondary-100 text-sm sm:text-base">
                                    {address.name || 'Endereço'}
                                  </h3>
                                  {address.isDefault && (
                                    <span className="bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-200 px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1">
                                      <StarIcon className="w-3 h-3" />
                                      <span>Padrão</span>
                                    </span>
                                  )}
                                </div>
                                
                                <div className="text-secondary-600 dark:text-secondary-400 space-y-1 text-sm">
                                  <p>
                                    {address.street}, {address.number}
                                    {address.complement && `, ${address.complement}`}
                                  </p>
                                  <p>
                                    {address.neighborhood} - {address.city}/{address.state}
                                  </p>
                                  <p>CEP: {formatZipCode(address.zipCode)}</p>
                                </div>
                              </div>
                              
                              <div className="flex sm:flex-col items-center justify-end gap-2 sm:ml-4">
                                {!address.isDefault && (
                                  <button
                                    onClick={() => handleSetDefaultAddress(address.id)}
                                    className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 text-xs sm:text-sm font-medium whitespace-nowrap"
                                  >
                                    Definir padrão
                                  </button>
                                )}
                                
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => handleEditAddress(address)}
                                    className="p-2 text-secondary-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                                  >
                                    <PencilIcon className="w-4 h-4" />
                                  </button>
                                  
                                  <button
                                    onClick={() => handleDeleteAddress(address.id)}
                                    className="p-2 text-red-400 hover:text-red-600 dark:hover:text-red-300 transition-colors"
                                  >
                                    <TrashIcon className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <MapPinIcon className="w-16 h-16 text-secondary-300 dark:text-secondary-600 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-secondary-900 dark:text-secondary-100 mb-2">
                          Nenhum endereço cadastrado
                        </h3>
                        <p className="text-secondary-600 dark:text-secondary-400 mb-6">
                          Adicione um endereço para facilitar suas compras
                        </p>
                        <button
                          onClick={() => setShowAddressForm(true)}
                          className="btn-primary"
                        >
                          Adicionar Primeiro Endereço
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {activeTab === 'cards' && (
                <motion.div
                  key="cards"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="space-y-4 sm:space-y-6">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <h2 className="text-lg sm:text-xl font-semibold text-secondary-900 dark:text-secondary-100">
                        Meus Cartões
                      </h2>
                      <button
                        onClick={() => setShowCardForm(true)}
                        className="btn-primary flex items-center justify-center space-x-2 text-sm sm:text-base w-full sm:w-auto"
                      >
                        <PlusIcon className="w-4 h-4" />
                        <span>Adicionar Cartão</span>
                      </button>
                    </div>

                    {/* Cards List */}
                    {hasCards() ? (
                      <div className="space-y-4">
                        {cards.map((card) => (
                          <div key={card.id} className="card p-4 sm:p-6">
                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                              <div className="flex-1">
                                <div className="flex flex-wrap items-center gap-2 mb-2">
                                  <div 
                                    className="w-12 h-8 sm:w-16 sm:h-10 rounded flex items-center justify-center text-white font-bold text-[10px] sm:text-xs shadow-md"
                                    style={{ backgroundColor: card.cardBrand === 'Visa' ? '#1A1F71' : card.cardBrand === 'Mastercard' ? '#EB001B' : '#2563eb' }}
                                  >
                                    {card.cardBrand}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <h3 className="font-semibold text-secondary-900 dark:text-secondary-100 text-sm sm:text-base truncate">
                                      {card.nickname}
                                    </h3>
                                    <p className="text-xs sm:text-sm text-secondary-600 dark:text-secondary-400">
                                      •••• •••• •••• {card.lastFourDigits}
                                    </p>
                                  </div>
                                  {card.id === defaultCardId && (
                                    <span className="bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-200 px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1">
                                      <StarIcon className="w-3 h-3" />
                                      <span className="hidden xs:inline">Padrão</span>
                                    </span>
                                  )}
                                </div>
                                
                                <div className="text-secondary-600 dark:text-secondary-400 space-y-1 text-xs sm:text-sm mt-2">
                                  <p className="truncate">
                                    <span className="font-medium">Titular:</span> {card.cardholderName}
                                  </p>
                                  {card.expiryDate && (
                                    <p>
                                      <span className="font-medium">Validade:</span> {card.expiryDate}
                                    </p>
                                  )}
                                </div>
                              </div>
                              
                              <div className="flex sm:flex-col items-center justify-end gap-2">
                                {card.id !== defaultCardId && (
                                  <button
                                    onClick={() => setDefaultCard(card.id)}
                                    className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 text-xs sm:text-sm font-medium whitespace-nowrap"
                                  >
                                    Definir padrão
                                  </button>
                                )}
                                <button
                                  onClick={() => handleRemoveCard(card.id)}
                                  className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 text-xs sm:text-sm font-medium"
                                >
                                  Remover
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <IdentificationIcon className="w-16 h-16 text-secondary-300 dark:text-secondary-600 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-secondary-900 dark:text-secondary-100 mb-2">
                          Nenhum cartão cadastrado
                        </h3>
                        <p className="text-secondary-600 dark:text-secondary-400 mb-6">
                          Adicione seus cartões para facilitar suas compras futuras
                        </p>
                        <button
                          onClick={() => setShowCardForm(true)}
                          className="btn-primary flex items-center space-x-2 mx-auto"
                        >
                          <PlusIcon className="w-4 h-4" />
                          <span>Adicionar Cartão</span>
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 hidden lg:block">
            <div className="card p-6 sticky top-8">
              <h3 className="text-lg font-semibold text-secondary-900 dark:text-secondary-100 mb-4">
                Informações
              </h3>
              
              <div className="space-y-4 text-sm text-secondary-600 dark:text-secondary-400">
                <div className="flex items-center space-x-2">
                  <CheckIcon className="w-4 h-4 text-green-500" />
                  <span>Dados seguros e criptografados</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckIcon className="w-4 h-4 text-green-500" />
                  <span>Endereços salvos para compras</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckIcon className="w-4 h-4 text-green-500" />
                  <span>Atualizações em tempo real</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Address Form Modal */}
        <AnimatePresence>
          {showAddressForm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-white dark:bg-secondary-800 rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto m-4"
              >
                <div className="p-4 sm:p-6">
                  <div className="flex items-center justify-between mb-4 sm:mb-6">
                    <h3 className="text-lg sm:text-xl font-semibold text-secondary-900 dark:text-secondary-100">
                      {editingAddressId ? 'Editar Endereço' : 'Adicionar Endereço'}
                    </h3>
                    <button
                      onClick={() => {
                        setShowAddressForm(false);
                        setIsEditingAddress(false);
                        setEditingAddressId(null);
                        setAddressForm({
                          name: '',
                          zipCode: '',
                          street: '',
                          number: '',
                          complement: '',
                          neighborhood: '',
                          city: '',
                          state: '',
                          isDefault: false,
                        });
                      }}
                      className="p-2 text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors"
                    >
                      <XMarkIcon className="w-6 h-6" />
                    </button>
                  </div>

                  <form onSubmit={handleAddressSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                        Nome do Endereço
                      </label>
                      <input
                        type="text"
                        value={addressForm.name}
                        onChange={(e) => setAddressForm({ ...addressForm, name: e.target.value })}
                        className="input-field"
                        placeholder="Ex: Casa, Trabalho, etc."
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                          CEP *
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            value={addressForm.zipCode}
                            onChange={(e) => setAddressForm({ ...addressForm, zipCode: e.target.value })}
                            onBlur={(e) => handleCepBlur(e.target.value)}
                            className="input-field"
                            placeholder="00000-000"
                            required
                            maxLength={9}
                          />
                          {isLoadingCep && (
                            <div className="absolute right-3 top-1/2 -translate-y-1/2">
                              <LoadingSpinner size="sm" />
                            </div>
                          )}
                        </div>
                        <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-1">
                          Digite o CEP e pressione Tab para preenchimento automático
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                          Número *
                        </label>
                        <input
                          type="text"
                          value={addressForm.number}
                          onChange={(e) => setAddressForm({ ...addressForm, number: e.target.value })}
                          className="input-field"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                        Rua/Avenida *
                      </label>
                      <input
                        type="text"
                        value={addressForm.street}
                        onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                        className="input-field"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                        Complemento
                      </label>
                      <input
                        type="text"
                        value={addressForm.complement}
                        onChange={(e) => setAddressForm({ ...addressForm, complement: e.target.value })}
                        className="input-field"
                        placeholder="Apartamento, bloco, etc."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                        Bairro *
                      </label>
                      <input
                        type="text"
                        value={addressForm.neighborhood}
                        onChange={(e) => setAddressForm({ ...addressForm, neighborhood: e.target.value })}
                        className="input-field"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                          Cidade *
                        </label>
                        <input
                          type="text"
                          value={addressForm.city}
                          onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                          className="input-field"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                          Estado *
                        </label>
                        <select
                          value={addressForm.state}
                          onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                          className="input-field"
                          required
                        >
                          <option value="">Selecione</option>
                          <option value="AC">Acre</option>
                          <option value="AL">Alagoas</option>
                          <option value="AP">Amapá</option>
                          <option value="AM">Amazonas</option>
                          <option value="BA">Bahia</option>
                          <option value="CE">Ceará</option>
                          <option value="DF">Distrito Federal</option>
                          <option value="ES">Espírito Santo</option>
                          <option value="GO">Goiás</option>
                          <option value="MA">Maranhão</option>
                          <option value="MT">Mato Grosso</option>
                          <option value="MS">Mato Grosso do Sul</option>
                          <option value="MG">Minas Gerais</option>
                          <option value="PA">Pará</option>
                          <option value="PB">Paraíba</option>
                          <option value="PR">Paraná</option>
                          <option value="PE">Pernambuco</option>
                          <option value="PI">Piauí</option>
                          <option value="RJ">Rio de Janeiro</option>
                          <option value="RN">Rio Grande do Norte</option>
                          <option value="RS">Rio Grande do Sul</option>
                          <option value="RO">Rondônia</option>
                          <option value="RR">Roraima</option>
                          <option value="SC">Santa Catarina</option>
                          <option value="SP">São Paulo</option>
                          <option value="SE">Sergipe</option>
                          <option value="TO">Tocantins</option>
                        </select>
                      </div>
                    </div>

                    {!editingAddressId && (
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id="isDefault"
                          checked={addressForm.isDefault}
                          onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-secondary-300 rounded"
                        />
                        <label htmlFor="isDefault" className="ml-2 block text-sm text-secondary-700 dark:text-secondary-300">
                          Definir como endereço padrão
                        </label>
                      </div>
                    )}

                    <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 sm:space-x-3 pt-4">
                      <button
                        type="button"
                        onClick={() => {
                          setShowAddressForm(false);
                          setIsEditingAddress(false);
                          setEditingAddressId(null);
                          setAddressForm({
                            name: '',
                            zipCode: '',
                            street: '',
                            number: '',
                            complement: '',
                            neighborhood: '',
                            city: '',
                            state: '',
                            isDefault: false,
                          });
                        }}
                        className="btn-secondary w-full sm:w-auto"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="btn-primary flex items-center justify-center space-x-2 w-full sm:w-auto"
                      >
                        <CheckIcon className="w-4 h-4" />
                        <span>{editingAddressId ? 'Atualizar' : 'Adicionar'}</span>
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Card Form Modal */}
        <AnimatePresence>
          {showCardForm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-white dark:bg-secondary-800 rounded-xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto m-4"
              >
                <div className="p-4 sm:p-6">
                  <div className="flex items-center justify-between mb-4 sm:mb-6">
                    <h3 className="text-lg sm:text-xl font-semibold text-secondary-900 dark:text-secondary-100">
                      Adicionar Cartão
                    </h3>
                    <button
                      onClick={() => {
                        setShowCardForm(false);
                        setCardForm({
                          cardNumber: '',
                          cardholderName: '',
                          expiryDate: '',
                          cvv: '',
                          nickname: '',
                          isDefault: false,
                        });
                      }}
                      className="p-2 text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors"
                    >
                      <XMarkIcon className="w-6 h-6" />
                    </button>
                  </div>

                  <form onSubmit={handleCardSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                        Número do Cartão *
                      </label>
                      <input
                        type="text"
                        value={cardForm.cardNumber}
                        onChange={(e) => {
                          const formatted = formatCardNumber(e.target.value);
                          if (formatted.replace(/\s/g, '').length <= 19) {
                            setCardForm({ ...cardForm, cardNumber: formatted });
                          }
                        }}
                        className="input-field font-mono"
                        placeholder="1234 5678 9012 3456"
                        required
                        maxLength={23}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                        Nome do Titular *
                      </label>
                      <input
                        type="text"
                        value={cardForm.cardholderName}
                        onChange={(e) => setCardForm({ ...cardForm, cardholderName: e.target.value.toUpperCase() })}
                        className="input-field uppercase"
                        placeholder="NOME COMO NO CARTÃO"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                          Validade *
                        </label>
                        <input
                          type="text"
                          value={cardForm.expiryDate}
                          onChange={(e) => {
                            const formatted = formatExpiryDate(e.target.value);
                            if (formatted.length <= 5) {
                              setCardForm({ ...cardForm, expiryDate: formatted });
                            }
                          }}
                          className="input-field font-mono"
                          placeholder="MM/AA"
                          required
                          maxLength={5}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                          CVV *
                        </label>
                        <input
                          type="text"
                          value={cardForm.cvv}
                          onChange={(e) => {
                            const value = e.target.value.replace(/\D/g, '');
                            if (value.length <= 4) {
                              setCardForm({ ...cardForm, cvv: value });
                            }
                          }}
                          className="input-field font-mono"
                          placeholder="123"
                          required
                          maxLength={4}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                        Apelido (opcional)
                      </label>
                      <input
                        type="text"
                        value={cardForm.nickname}
                        onChange={(e) => setCardForm({ ...cardForm, nickname: e.target.value })}
                        className="input-field"
                        placeholder="Ex: Cartão Principal, Cartão de Crédito"
                      />
                      <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-1">
                        Se não preencher, será gerado automaticamente
                      </p>
                    </div>

                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="cardIsDefault"
                        checked={cardForm.isDefault}
                        onChange={(e) => setCardForm({ ...cardForm, isDefault: e.target.checked })}
                        className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-secondary-300 rounded"
                      />
                      <label htmlFor="cardIsDefault" className="ml-2 block text-sm text-secondary-700 dark:text-secondary-300">
                        Definir como cartão padrão
                      </label>
                    </div>

                    <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                      <p className="text-xs text-yellow-800 dark:text-yellow-200">
                        <span className="font-semibold">Aviso:</span> Os dados do cartão estão sendo armazenados localmente. 
                        Quando a API da Allon estiver integrada, os dados serão enviados de forma segura e criptografada.
                      </p>
                    </div>

                    <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 sm:space-x-3 pt-4">
                      <button
                        type="button"
                        onClick={() => {
                          setShowCardForm(false);
                          setCardForm({
                            cardNumber: '',
                            cardholderName: '',
                            expiryDate: '',
                            cvv: '',
                            nickname: '',
                            isDefault: false,
                          });
                        }}
                        className="btn-secondary w-full sm:w-auto"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="btn-primary flex items-center justify-center space-x-2 w-full sm:w-auto"
                      >
                        <CheckIcon className="w-4 h-4" />
                        <span>Adicionar</span>
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ProfilePage;
