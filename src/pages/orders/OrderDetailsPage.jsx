import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeftIcon,
  TruckIcon,
  MapPinIcon,
  CreditCardIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  ArchiveBoxIcon,
  DocumentDuplicateIcon,
  ShoppingBagIcon,
} from '@heroicons/react/24/outline';
import useOrdersStore from '@stores/ordersStore';
import LoadingSpinner from '@components/ui/LoadingSpinner';
import { toast } from 'react-hot-toast';

const OrderDetailsPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancellationReason, setCancellationReason] = useState('');

  const {
    currentOrder,
    isLoading,
    fetchOrder,
    cancelOrder,
    clearCurrentOrder,
  } = useOrdersStore();

  useEffect(() => {
    fetchOrder(orderId);
    return () => clearCurrentOrder();
  }, [orderId]);

  const handleCancelOrder = async () => {
    if (!cancellationReason.trim()) {
      toast.error('Por favor, informe o motivo do cancelamento');
      return;
    }

    const result = await cancelOrder(orderId, cancellationReason);
    if (result.success) {
      setShowCancelModal(false);
      setCancellationReason('');
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(price);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200',
      confirmed: 'bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-200',
      processing: 'bg-purple-100 dark:bg-purple-900/20 text-purple-800 dark:text-purple-200',
      shipped: 'bg-indigo-100 dark:bg-indigo-900/20 text-indigo-800 dark:text-indigo-200',
      delivered: 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-200',
      cancelled: 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-200',
    };
    return colors[status] || colors.pending;
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: ClockIcon,
      confirmed: CheckCircleIcon,
      processing: ArchiveBoxIcon,
      shipped: TruckIcon,
      delivered: CheckCircleIcon,
      cancelled: XCircleIcon,
    };
    const Icon = icons[status] || ClockIcon;
    return <Icon className="w-5 h-5" />;
  };

  const canCancelOrder = () => {
    return currentOrder && ['pending', 'confirmed', 'processing'].includes(currentOrder.status);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copiado para a área de transferência!');
  };

  if (isLoading || !currentOrder) {
    return (
      <div className="min-h-screen bg-secondary-50 dark:bg-secondary-900">
        <div className="container-app py-8">
          <div className="text-center py-20">
            <LoadingSpinner size="lg" />
            <p className="mt-4 text-secondary-600 dark:text-secondary-400">
              Carregando detalhes do pedido...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-50 via-white to-secondary-100 dark:from-secondary-950 dark:via-secondary-900 dark:to-secondary-950">
      <div className="container-app py-4 sm:py-8 px-4 sm:px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 sm:mb-8"
        >
          <button
            onClick={() => navigate('/orders')}
            className="flex items-center space-x-2 text-secondary-600 dark:text-secondary-400 hover:text-primary-600 dark:hover:text-primary-400 mb-6 group transition-colors"
          >
            <div className="w-8 h-8 rounded-lg bg-secondary-100 dark:bg-secondary-800 flex items-center justify-center group-hover:bg-primary-100 dark:group-hover:bg-primary-900/30 transition-colors">
              <ArrowLeftIcon className="w-4 h-4" />
            </div>
            <span className="font-medium">Voltar para pedidos</span>
          </button>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 card p-6 bg-gradient-to-br from-white to-secondary-50/50 dark:from-secondary-800 dark:to-secondary-900/50 border border-secondary-200 dark:border-secondary-700">
            <div className="flex items-center space-x-4">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shadow-lg">
                <ShoppingBagIcon className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-secondary-900 to-secondary-700 dark:from-secondary-100 dark:to-secondary-300 bg-clip-text text-transparent mb-1">
                  {currentOrder.orderNumber}
                </h1>
                <p className="text-sm sm:text-base text-secondary-600 dark:text-secondary-400 flex items-center space-x-2">
                  <ClockIcon className="w-4 h-4" />
                  <span>Pedido realizado em {formatDate(currentOrder.createdAt)}</span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className={`px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center space-x-2 shadow-md ${getStatusColor(currentOrder.status)}`}>
                {getStatusIcon(currentOrder.status)}
                <span>{currentOrder.statusLabel}</span>
              </span>
              {canCancelOrder() && (
                <button
                  onClick={() => setShowCancelModal(true)}
                  className="btn-secondary text-red-600 dark:text-red-400 border-red-300 dark:border-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 text-sm font-semibold shadow-sm hover:shadow-md"
                >
                  Cancelar Pedido
                </button>
              )}
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Tracking */}
            {currentOrder.tracking && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="card p-6 bg-gradient-to-br from-white to-blue-50/30 dark:from-secondary-800 dark:to-blue-900/10 border border-blue-100 dark:border-blue-900/30"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
                      <TruckIcon className="w-5 h-5 text-white" />
                    </div>
                    <h2 className="text-xl font-bold text-secondary-900 dark:text-secondary-100">
                      Rastreamento
                    </h2>
                  </div>
                  {currentOrder.tracking.code && (
                    <button
                      onClick={() => copyToClipboard(currentOrder.tracking.code)}
                      className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors text-sm font-medium border border-primary-200 dark:border-primary-800/50"
                    >
                      <DocumentDuplicateIcon className="w-4 h-4" />
                      <span>{currentOrder.tracking.code}</span>
                    </button>
                  )}
                </div>

                {/* Timeline */}
                <div className="space-y-5 mb-6">
                  {currentOrder.tracking.events.map((event, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 * index }}
                      className="flex gap-4"
                    >
                      <div className="flex flex-col items-center">
                        <div className={`w-4 h-4 rounded-full ${index === 0 ? 'bg-gradient-to-br from-primary-500 to-primary-600 shadow-lg shadow-primary-500/50' : 'bg-secondary-300 dark:bg-secondary-600'} ring-4 ring-white dark:ring-secondary-800`} />
                        {index !== currentOrder.tracking.events.length - 1 && (
                          <div className="w-0.5 flex-1 bg-gradient-to-b from-secondary-300 to-secondary-200 dark:from-secondary-600 dark:to-secondary-700 mt-2" />
                        )}
                      </div>
                      <div className={`flex-1 pb-5 ${index === 0 ? 'bg-gradient-to-r from-primary-50 to-transparent dark:from-primary-900/10 dark:to-transparent -ml-2 pl-6 pr-4 py-3 rounded-xl' : ''}`}>
                        <p className={`font-semibold ${index === 0 ? 'text-primary-900 dark:text-primary-100' : 'text-secondary-900 dark:text-secondary-100'}`}>
                          {event.status}
                        </p>
                        <p className="text-sm text-secondary-600 dark:text-secondary-400 mt-1">
                          {event.description}
                        </p>
                        <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-2 flex items-center space-x-1">
                          <ClockIcon className="w-3 h-3" />
                          <span>{formatDate(event.date)}</span>
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {currentOrder.tracking.url && (
                  <a
                    href={currentOrder.tracking.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary w-full flex items-center justify-center space-x-2 shadow-lg hover:shadow-xl"
                  >
                    <TruckIcon className="w-5 h-5" />
                    <span>Rastrear no site dos {currentOrder.tracking.carrier}</span>
                  </a>
                )}
              </motion.div>
            )}

            {/* Items */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="card p-6 bg-gradient-to-br from-white to-secondary-50/50 dark:from-secondary-800 dark:to-secondary-900/50 border border-secondary-200 dark:border-secondary-700"
            >
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center shadow-lg">
                  <ArchiveBoxIcon className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-xl font-bold text-secondary-900 dark:text-secondary-100">
                  Itens do Pedido
                </h2>
              </div>
              <div className="space-y-4">
                {currentOrder.items.map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * index }}
                    className="flex gap-4 p-4 bg-gradient-to-r from-secondary-50 to-white dark:from-secondary-900/50 dark:to-secondary-800/50 rounded-xl border border-secondary-200 dark:border-secondary-700 hover:shadow-md transition-all group"
                  >
                    <div className="w-24 h-24 rounded-xl bg-secondary-200 dark:bg-secondary-700 overflow-hidden flex-shrink-0 ring-2 ring-white dark:ring-secondary-800 shadow-md group-hover:shadow-lg transition-shadow">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-secondary-900 dark:text-secondary-100 mb-2 text-lg">
                        {item.name}
                      </h3>
                      {item.variation && (
                        <p className="text-sm text-secondary-600 dark:text-secondary-400 mb-2 flex items-center space-x-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary-500"></span>
                          <span>{item.variation}</span>
                        </p>
                      )}
                      <div className="flex items-center space-x-2">
                        <span className="px-3 py-1 rounded-lg bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-sm font-semibold">
                          Quantidade: {item.quantity}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-xl text-secondary-900 dark:text-secondary-100">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                      <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-1">
                        {formatPrice(item.price)} / un
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Summary */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="card p-6 bg-gradient-to-br from-green-50 to-white dark:from-green-900/10 dark:to-secondary-800 border border-green-100 dark:border-green-900/30"
            >
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold text-lg">R$</span>
                </div>
                <h2 className="text-xl font-bold text-secondary-900 dark:text-secondary-100">
                  Resumo do Pedido
                </h2>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-secondary-600 dark:text-secondary-400 font-medium">Subtotal</span>
                  <span className="text-secondary-900 dark:text-secondary-100 font-semibold">{formatPrice(currentOrder.subtotal)}</span>
                </div>
                {currentOrder.discount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-secondary-600 dark:text-secondary-400 font-medium">Desconto</span>
                    <span className="text-green-600 dark:text-green-400 font-semibold">-{formatPrice(currentOrder.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-secondary-600 dark:text-secondary-400 font-medium">Frete</span>
                  <span className="text-secondary-900 dark:text-secondary-100 font-semibold">
                    {currentOrder.shipping === 0 ? (
                      <span className="text-green-600 dark:text-green-400">Grátis</span>
                    ) : (
                      formatPrice(currentOrder.shipping)
                    )}
                  </span>
                </div>
                <div className="border-t border-green-200 dark:border-green-800/50 pt-3 mt-3">
                  <div className="flex justify-between items-center bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/20 dark:to-emerald-900/20 p-3 rounded-xl">
                    <span className="font-bold text-secondary-900 dark:text-secondary-100">Total</span>
                    <span className="font-bold text-2xl bg-gradient-to-r from-green-600 to-green-800 dark:from-green-400 dark:to-green-600 bg-clip-text text-transparent">
                      {formatPrice(currentOrder.total)}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Payment */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="card p-6 bg-gradient-to-br from-purple-50 to-white dark:from-purple-900/10 dark:to-secondary-800 border border-purple-100 dark:border-purple-900/30"
            >
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center shadow-lg">
                  <CreditCardIcon className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-xl font-bold text-secondary-900 dark:text-secondary-100">
                  Pagamento
                </h2>
              </div>
              <div className="space-y-2">
                <div className="bg-gradient-to-r from-purple-100 to-purple-50 dark:from-purple-900/20 dark:to-purple-800/20 p-3 rounded-lg">
                  <p className="text-sm font-semibold text-purple-900 dark:text-purple-100">
                    {currentOrder.payment.method === 'credit_card' ? 'Cartão de Crédito' :
                     currentOrder.payment.method === 'pix' ? 'PIX' :
                     currentOrder.payment.method === 'boleto' ? 'Boleto' :
                     'Outro'}
                  </p>
                  {currentOrder.payment.lastDigits && (
                    <p className="text-secondary-900 dark:text-secondary-100 font-bold mt-1">
                      {currentOrder.payment.brand} •••• {currentOrder.payment.lastDigits}
                    </p>
                  )}
                  {currentOrder.payment.installments > 1 && (
                    <p className="text-sm text-secondary-600 dark:text-secondary-400 mt-1">
                      {currentOrder.payment.installments}x de {formatPrice(currentOrder.total / currentOrder.payment.installments)}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>

            {/* Shipping Address */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="card p-6 bg-gradient-to-br from-blue-50 to-white dark:from-blue-900/10 dark:to-secondary-800 border border-blue-100 dark:border-blue-900/30"
            >
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg">
                  <MapPinIcon className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-xl font-bold text-secondary-900 dark:text-secondary-100">
                  Endereço de Entrega
                </h2>
              </div>
              <div className="bg-gradient-to-r from-blue-100 to-blue-50 dark:from-blue-900/20 dark:to-blue-800/20 p-4 rounded-lg">
                <div className="text-sm text-secondary-700 dark:text-secondary-300 space-y-1.5 font-medium">
                  <p>{currentOrder.shippingAddress.street}, {currentOrder.shippingAddress.number}</p>
                  {currentOrder.shippingAddress.complement && (
                    <p>{currentOrder.shippingAddress.complement}</p>
                  )}
                  <p>{currentOrder.shippingAddress.neighborhood}</p>
                  <p className="font-semibold">{currentOrder.shippingAddress.city} - {currentOrder.shippingAddress.state}</p>
                  <p className="text-xs text-secondary-500 dark:text-secondary-400 pt-2 border-t border-blue-200 dark:border-blue-800/50">
                    CEP: {currentOrder.shippingAddress.zipCode}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Cancel Modal */}
        {showCancelModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white dark:bg-secondary-800 rounded-2xl shadow-2xl max-w-md w-full p-8 border border-secondary-200 dark:border-secondary-700"
            >
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center shadow-lg">
                  <XCircleIcon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">
                  Cancelar Pedido
                </h3>
              </div>
              
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 rounded-xl p-4 mb-6">
                <p className="text-sm text-red-800 dark:text-red-200 font-medium">
                  ⚠️ Tem certeza que deseja cancelar este pedido? Esta ação não pode ser desfeita.
                </p>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-semibold text-secondary-700 dark:text-secondary-300 mb-3">
                  Motivo do Cancelamento *
                </label>
                <textarea
                  value={cancellationReason}
                  onChange={(e) => setCancellationReason(e.target.value)}
                  className="input-field w-full h-32 resize-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  placeholder="Por favor, informe o motivo do cancelamento para que possamos melhorar nosso serviço..."
                  required
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowCancelModal(false)}
                  className="btn-secondary flex-1 font-semibold"
                >
                  Voltar
                </button>
                <button
                  onClick={handleCancelOrder}
                  className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white px-6 py-3 rounded-xl flex-1 transition-all font-semibold shadow-lg hover:shadow-xl"
                >
                  Confirmar Cancelamento
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderDetailsPage;
