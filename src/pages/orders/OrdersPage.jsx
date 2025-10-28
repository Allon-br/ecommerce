import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  ShoppingBagIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  TruckIcon,
  ArchiveBoxIcon,
} from '@heroicons/react/24/outline';
import useOrdersStore from '@stores/ordersStore';
import LoadingSpinner from '@components/ui/LoadingSpinner';

const OrdersPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');

  const {
    orders,
    isLoading,
    fetchOrders,
    updateFilters,
    countByStatus,
    getStats,
  } = useOrdersStore();

  const counts = countByStatus();
  const stats = getStats();

  useEffect(() => {
    fetchOrders({ status: selectedStatus, search: searchTerm });
  }, []);

  const handleSearch = (value) => {
    setSearchTerm(value);
    updateFilters({ search: value, status: selectedStatus });
  };

  const handleStatusFilter = (status) => {
    setSelectedStatus(status);
    updateFilters({ status, search: searchTerm });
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
    return icons[status] || ClockIcon;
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
    });
  };

  const statusFilters = [
    { id: 'all', label: 'Todos', count: counts.all },
    { id: 'processing', label: 'Em Preparação', count: counts.processing },
    { id: 'shipped', label: 'Em Transporte', count: counts.shipped },
    { id: 'delivered', label: 'Entregues', count: counts.delivered },
    { id: 'cancelled', label: 'Cancelados', count: counts.cancelled },
  ];

  if (isLoading && orders.length === 0) {
    return (
      <div className="min-h-screen bg-secondary-50 dark:bg-secondary-900">
        <div className="container-app py-8">
          <div className="text-center py-20">
            <LoadingSpinner size="lg" />
            <p className="mt-4 text-secondary-600 dark:text-secondary-400">
              Carregando pedidos...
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
        <div className="mb-6 sm:mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shadow-lg">
              <ShoppingBagIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-secondary-900 to-secondary-700 dark:from-secondary-100 dark:to-secondary-300 bg-clip-text text-transparent">
                Meus Pedidos
              </h1>
              <p className="text-sm sm:text-base text-secondary-600 dark:text-secondary-400">
                Acompanhe seus pedidos e histórico de compras
              </p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6 sm:mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card p-5 bg-gradient-to-br from-blue-50 to-white dark:from-blue-900/10 dark:to-secondary-800 border border-blue-100 dark:border-blue-900/30 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Total de Pedidos</p>
              <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <ShoppingBagIcon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
            <p className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 dark:from-blue-400 dark:to-blue-600 bg-clip-text text-transparent">
              {stats.totalOrders}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card p-5 bg-gradient-to-br from-green-50 to-white dark:from-green-900/10 dark:to-secondary-800 border border-green-100 dark:border-green-900/30 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-green-600 dark:text-green-400">Total Gasto</p>
              <div className="w-8 h-8 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <span className="text-green-600 dark:text-green-400 font-bold text-xs">R$</span>
              </div>
            </div>
            <p className="text-3xl font-bold bg-gradient-to-r from-green-600 to-green-800 dark:from-green-400 dark:to-green-600 bg-clip-text text-transparent">
              {formatPrice(stats.totalSpent)}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card p-5 col-span-2 lg:col-span-2 bg-gradient-to-br from-purple-50 to-white dark:from-purple-900/10 dark:to-secondary-800 border border-purple-100 dark:border-purple-900/30 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-purple-600 dark:text-purple-400">Ticket Médio</p>
              <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                <CheckCircleIcon className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
            <p className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 dark:from-purple-400 dark:to-purple-600 bg-clip-text text-transparent">
              {formatPrice(stats.averageOrderValue)}
            </p>
          </motion.div>
        </div>

        {/* Search and Filters */}
        <div className="space-y-4 mb-6">
          {/* Search */}
          <div className="relative group">
            <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-secondary-400 group-focus-within:text-primary-600 transition-colors" />
            <input
              type="text"
              placeholder="Buscar por número do pedido ou produto..."
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              className="input-field pl-12 w-full shadow-sm focus:shadow-md transition-shadow"
            />
          </div>

          {/* Status Filters */}
          <div className="flex overflow-x-auto gap-2 pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-hide">
            {statusFilters.map((filter, index) => (
              <motion.button
                key={filter.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index }}
                onClick={() => handleStatusFilter(filter.id)}
                className={`px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-300 ${
                  selectedStatus === filter.id
                    ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-lg shadow-primary-500/30 scale-105'
                    : 'bg-white dark:bg-secondary-800 text-secondary-700 dark:text-secondary-300 hover:bg-secondary-50 dark:hover:bg-secondary-700 hover:shadow-md border border-secondary-200 dark:border-secondary-700'
                }`}
              >
                {filter.label}
                {filter.count > 0 && (
                  <span className={`ml-2 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    selectedStatus === filter.id
                      ? 'bg-white/20 text-white'
                      : 'bg-secondary-200 dark:bg-secondary-700 text-secondary-700 dark:text-secondary-300'
                  }`}>
                    {filter.count}
                  </span>
                )}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Orders List */}
        {orders.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16 card bg-gradient-to-br from-white to-secondary-50 dark:from-secondary-800 dark:to-secondary-900"
          >
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-secondary-100 to-secondary-200 dark:from-secondary-700 dark:to-secondary-800 flex items-center justify-center mx-auto mb-4">
              <ShoppingBagIcon className="w-10 h-10 text-secondary-400 dark:text-secondary-500" />
            </div>
            <h3 className="text-xl font-bold text-secondary-900 dark:text-secondary-100 mb-2">
              Nenhum pedido encontrado
            </h3>
            <p className="text-secondary-600 dark:text-secondary-400 mb-8 max-w-md mx-auto">
              {searchTerm || selectedStatus !== 'all'
                ? 'Tente ajustar os filtros de busca para encontrar seus pedidos'
                : 'Você ainda não fez nenhum pedido. Comece a explorar nossos produtos!'}
            </p>
            <Link to="/catalog" className="btn-primary inline-flex items-center space-x-2 shadow-lg hover:shadow-xl">
              <ShoppingBagIcon className="w-5 h-5" />
              <span>Começar a Comprar</span>
            </Link>
          </motion.div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {orders.map((order, orderIndex) => {
                const StatusIcon = getStatusIcon(order.status);
                return (
                  <motion.div
                    key={order.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3, delay: orderIndex * 0.05 }}
                  >
                    <Link
                      to={`/orders/${order.id}`}
                      className="card p-5 sm:p-6 block hover:shadow-2xl transition-all duration-300 group hover:-translate-y-1 border border-secondary-100 dark:border-secondary-800 bg-gradient-to-br from-white to-secondary-50/50 dark:from-secondary-800 dark:to-secondary-900/50"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-3 mb-2">
                            <h3 className="text-lg sm:text-xl font-bold text-secondary-900 dark:text-secondary-100 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                              {order.orderNumber}
                            </h3>
                            <span
                              className={`px-4 py-1.5 rounded-full text-xs font-semibold flex items-center space-x-1.5 shadow-sm ${getStatusColor(
                                order.status
                              )}`}
                            >
                              <StatusIcon className="w-3.5 h-3.5" />
                              <span>{order.statusLabel}</span>
                            </span>
                          </div>
                          <p className="text-sm text-secondary-600 dark:text-secondary-400 flex items-center space-x-2">
                            <ClockIcon className="w-4 h-4" />
                            <span>Pedido realizado em {formatDate(order.createdAt)}</span>
                          </p>
                        </div>
                        <div className="text-left sm:text-right bg-gradient-to-br from-primary-50 to-primary-100/50 dark:from-primary-900/20 dark:to-primary-800/20 rounded-xl p-4 border border-primary-200/50 dark:border-primary-800/50">
                          <p className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 dark:from-primary-400 dark:to-primary-600 bg-clip-text text-transparent">
                            {formatPrice(order.total)}
                          </p>
                          <p className="text-xs sm:text-sm font-medium text-primary-700 dark:text-primary-300 mt-1">
                            {order.items.length} {order.items.length === 1 ? 'item' : 'itens'}
                          </p>
                        </div>
                      </div>

                      {/* Items Preview */}
                      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                        {order.items.slice(0, 4).map((item, index) => (
                          <motion.div
                            key={index}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.1 * index }}
                            className="flex-shrink-0 w-20 h-20 rounded-xl bg-secondary-100 dark:bg-secondary-700 overflow-hidden ring-2 ring-white dark:ring-secondary-800 shadow-md group-hover:shadow-lg transition-shadow"
                          >
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                            />
                          </motion.div>
                        ))}
                        {order.items.length > 4 && (
                          <div className="flex-shrink-0 w-20 h-20 rounded-xl bg-gradient-to-br from-secondary-200 to-secondary-300 dark:from-secondary-600 dark:to-secondary-700 flex items-center justify-center ring-2 ring-white dark:ring-secondary-800 shadow-md">
                            <span className="text-sm font-bold text-secondary-700 dark:text-secondary-300">
                              +{order.items.length - 4}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Tracking Info */}
                      {order.status === 'shipped' && order.estimatedDelivery && (
                        <div className="mt-5 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl border border-blue-200 dark:border-blue-800/50">
                          <p className="text-sm font-medium text-blue-800 dark:text-blue-200 flex items-center space-x-2">
                            <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-800/30 flex items-center justify-center">
                              <TruckIcon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                            </div>
                            <span>Previsão de entrega: <strong>{formatDate(order.estimatedDelivery)}</strong></span>
                          </p>
                        </div>
                      )}

                      {order.status === 'delivered' && order.deliveredAt && (
                        <div className="mt-5 p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl border border-green-200 dark:border-green-800/50">
                          <p className="text-sm font-medium text-green-800 dark:text-green-200 flex items-center space-x-2">
                            <div className="w-8 h-8 rounded-lg bg-green-100 dark:bg-green-800/30 flex items-center justify-center">
                              <CheckCircleIcon className="w-4 h-4 text-green-600 dark:text-green-400" />
                            </div>
                            <span>Entregue em <strong>{formatDate(order.deliveredAt)}</strong></span>
                          </p>
                        </div>
                      )}

                      {order.status === 'cancelled' && order.cancellationReason && (
                        <div className="mt-5 p-4 bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 rounded-xl border border-red-200 dark:border-red-800/50">
                          <p className="text-sm font-medium text-red-800 dark:text-red-200 flex items-center space-x-2">
                            <div className="w-8 h-8 rounded-lg bg-red-100 dark:bg-red-800/30 flex items-center justify-center">
                              <XCircleIcon className="w-4 h-4 text-red-600 dark:text-red-400" />
                            </div>
                            <span>Cancelado: <strong>{order.cancellationReason}</strong></span>
                          </p>
                        </div>
                      )}
                    </Link>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersPage;
