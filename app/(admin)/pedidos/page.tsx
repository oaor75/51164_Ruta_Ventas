'use client';

import { useEffect, useState } from 'react';
import { getOrders, getOrderById, deleteOrder } from '@/lib/actions/orders';
import { Order, OrderStatus } from '@/types';
import { 
  ShoppingCart, Search, Plus, Filter, Calendar, X, Eye, Trash2, ClipboardList, Clock, CheckCircle, HelpCircle, User, Store, AlertTriangle
} from 'lucide-react';
import Link from 'next/link';

export default function AdminPedidosPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Filters
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [sourceFilter, setSourceFilter] = useState('Todos');

  // Details Modal
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await getOrders();
      setOrders(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleOpenDetails = async (id: string) => {
    setLoadingDetails(true);
    try {
      const details = await getOrderById(id);
      setSelectedOrder(details);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleDeleteOrder = async (id: string) => {
    if (confirm('¿Está seguro de eliminar este pedido?')) {
      const res = await deleteOrder(id);
      if (res.success) {
        setOrders(prev => prev.filter(o => o.id !== id));
      } else {
        alert(res.error || 'Error al eliminar');
      }
    }
  };

  const getStatusBadge = (status: OrderStatus) => {
    const base = "text-[9px] font-bold px-2 py-0.5 rounded border uppercase inline-block";
    let classes = "";
    switch (status) {
      case 'entregado':
        classes = `${base} bg-emerald-950/60 border-emerald-500/20 text-emerald-400`;
        break;
      case 'parcial':
        classes = `${base} bg-amber-950/60 border-amber-500/20 text-amber-400`;
        break;
      case 'en_ruta':
        classes = `${base} bg-cyan-950/60 border-cyan-500/20 text-cyan-400 animate-pulse`;
        break;
      case 'pendiente':
        classes = `${base} bg-slate-900 border-slate-800 text-slate-400`;
        break;
      case 'cancelado':
        classes = `${base} bg-red-950/60 border-red-500/20 text-red-400`;
        break;
      default:
        classes = `${base} bg-slate-900 border-slate-800 text-slate-400`;
    }

    return (
      <span className={classes}>
        {status.replace('_', ' ')}
      </span>
    );
  };


  const getSourceIcon = (source: string) => {
    switch (source) {
      case 'whatsapp':
        return '🟢 WhatsApp';
      case 'telefono':
        return '📞 Teléfono';
      case 'web':
        return '🌐 Web';
      case 'manual':
      default:
        return '💼 Manual';
    }
  };

  const filteredOrders = orders.filter(o => {
    const matchesSearch = o.store_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          o.driver_name.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'Todos' || o.status === statusFilter;
    const matchesSource = sourceFilter === 'Todos' || o.source === sourceFilter;
    
    return matchesSearch && matchesStatus && matchesSource;
  });

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white font-heading">
            Gestión de Pedidos y Ventas
          </h1>
          <p className="text-slate-400 text-xs mt-0.5">
            Consulta, filtra y registra pedidos entrantes de tiendas naturistas valencianas.
          </p>
        </div>
        <Link
          href="/pedidos/nuevo"
          className="py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 shadow-md shadow-emerald-500/10 hover:shadow-lg hover:shadow-emerald-500/20 transition-all self-start sm:self-center shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[3]" /> Registrar Pedido
        </Link>
      </div>

      {/* 1. FILTER BAR */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Search */}
        <div className="md:col-span-2 relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Buscar por ID, tienda, vendedor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80 focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/20 outline-none text-white text-xs transition-all placeholder:text-slate-600"
          />
        </div>

        {/* Status Filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80 focus:border-emerald-500/60 outline-none text-white text-xs transition-all"
        >
          <option value="Todos" className="bg-slate-950">Todos los Estados</option>
          <option value="pendiente" className="bg-slate-950">Pendientes</option>
          <option value="en_ruta" className="bg-slate-950">En Ruta</option>
          <option value="entregado" className="bg-slate-950">Entregados</option>
          <option value="parcial" className="bg-slate-950">Entrega Parcial</option>
          <option value="cancelado" className="bg-slate-950">Cancelados</option>
        </select>

        {/* Source Filter */}
        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="px-3 py-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80 focus:border-emerald-500/60 outline-none text-white text-xs transition-all"
        >
          <option value="Todos" className="bg-slate-950">Todos los Canales</option>
          <option value="whatsapp" className="bg-slate-950">WhatsApp</option>
          <option value="telefono" className="bg-slate-950">Teléfono</option>
          <option value="web" className="bg-slate-950">Web Portal</option>
          <option value="manual" className="bg-slate-950">Manual (Admin)</option>
        </select>
      </div>

      {/* 2. ORDERS TABLE */}
      {loading ? (
        <div className="h-48 flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-slate-900 border-t-emerald-500 rounded-full animate-spin"></div>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="p-12 text-center text-slate-500 text-xs uppercase tracking-wide border border-dashed border-slate-900 rounded-2xl bg-slate-950">
          No hay registros de pedidos con los filtros actuales.
        </div>
      ) : (
        <div className="glass-card rounded-2xl border border-slate-900/60 overflow-hidden shadow-xl">
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-900 bg-slate-900/20 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-4 px-5">ID Pedido</th>
                  <th className="py-4 px-5">Tienda Naturista</th>
                  <th className="py-4 px-5">Canal</th>
                  <th className="py-4 px-5">Entrega</th>
                  <th className="py-4 px-5">Vendedor Asignado</th>
                  <th className="py-4 px-5 text-right">Monto Total</th>
                  <th className="py-4 px-5">Estado</th>
                  <th className="py-4 px-5 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/40 text-xs text-slate-300">
                {filteredOrders.map((order) => (
                  <tr 
                    key={order.id} 
                    className="hover:bg-slate-900/10 transition-all font-medium"
                  >
                    <td className="py-4 px-5 font-mono text-[10px] text-slate-500">
                      #{order.id.substring(0, 8)}
                    </td>
                    <td className="py-4 px-5">
                      <div className="font-bold text-white">{order.store_name}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">{order.store_zone} • {order.store_address}</div>
                    </td>
                    <td className="py-4 px-5 text-[10px] text-slate-400">
                      {getSourceIcon(order.source)}
                    </td>
                    <td className="py-4 px-5 font-mono text-[10px] text-slate-400">
                      📅 {order.delivery_date}
                    </td>
                    <td className="py-4 px-5 text-slate-400">
                      👤 {order.driver_name}
                    </td>
                    <td className="py-4 px-5 text-right font-bold text-white">
                      {order.total_amount.toFixed(2)} €
                    </td>
                    <td className="py-4 px-5">
                      {getStatusBadge(order.status)}
                    </td>
                    <td className="py-4 px-5">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleOpenDetails(order.id)}
                          className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-900 transition-all"
                          title="Ver Detalle"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteOrder(order.id)}
                          className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-red-400 hover:bg-red-950/20 hover:border-red-500/10 transition-all"
                          title="Eliminar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. ORDER LINES DETAIL DIALOG MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card w-full max-w-xl rounded-2xl overflow-hidden relative glow-emerald">
            {/* Top border decor */}
            <div className="h-1 bg-gradient-to-r from-emerald-500 to-teal-500"></div>

            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-900 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white font-heading">
                  Detalles del Pedido #{selectedOrder.id.substring(0, 8)}
                </h2>
                <span className="text-[9px] uppercase font-bold text-slate-500">
                  Canal de Ingreso: {selectedOrder.source.toUpperCase()}
                </span>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-1 rounded-lg border border-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body Info */}
            <div className="p-6 space-y-5 text-xs">
              <div className="grid grid-cols-2 gap-4 border-b border-slate-900 pb-4">
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500 block uppercase font-bold">Tienda Naturista</span>
                  <div className="font-bold text-slate-200 flex items-center gap-1">
                    <Store className="w-3.5 h-3.5 text-emerald-500" />
                    {selectedOrder.store?.name}
                  </div>
                  <span className="text-slate-400 block text-[10px]">{selectedOrder.store?.address}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500 block uppercase font-bold">Repartidor Asignado</span>
                  <div className="font-bold text-slate-200 flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-emerald-500" />
                    {selectedOrder.driver?.name || 'Sin Asignar'}
                  </div>
                  <span className="text-slate-400 block text-[10px]">{selectedOrder.driver?.phone || 'Sin Teléfono'}</span>
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-3">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <ClipboardList className="w-4.5 h-4.5 text-emerald-500" /> Líneas de Compra
                </h4>

                <div className="rounded-xl border border-slate-900 bg-slate-900/10 overflow-hidden">
                  <div className="max-h-48 overflow-y-auto custom-scrollbar">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-900 bg-slate-900/30 text-[9px] font-bold text-slate-500 uppercase tracking-wide">
                          <th className="py-2.5 px-4">Producto</th>
                          <th className="py-2.5 px-4 text-center">Pedido</th>
                          <th className="py-2.5 px-4 text-center">Entregado</th>
                          <th className="py-2.5 px-4 text-right">Precio Unitario</th>
                          <th className="py-2.5 px-4 text-right">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-900/30 text-[11px] text-slate-400">
                        {selectedOrder.items.map((item: any) => (
                          <tr key={item.id} className="hover:bg-slate-900/5 transition-all">
                            <td className="py-2.5 px-4 font-semibold text-slate-200">
                              {item.product_name}
                            </td>
                            <td className="py-2.5 px-4 text-center">
                              {item.quantity} {item.product_unit}
                            </td>
                            <td className="py-2.5 px-4 text-center font-bold text-slate-200">
                              {selectedOrder.status === 'pendiente' || selectedOrder.status === 'en_ruta' 
                                ? '-' 
                                : `${item.delivered_qty} ${item.product_unit}`
                              }
                            </td>
                            <td className="py-2.5 px-4 text-right font-mono">
                              {item.unit_price.toFixed(2)} €
                            </td>
                            <td className="py-2.5 px-4 text-right font-bold text-slate-300 font-mono">
                              {(item.unit_price * item.quantity).toFixed(2)} €
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Delivery notes or fail reasons */}
              {selectedOrder.notes && (
                <div className="p-3 rounded-xl bg-slate-900/20 border border-slate-900/60 text-slate-400">
                  <span className="text-[10px] text-slate-500 block uppercase font-bold">Comentarios del Pedido</span>
                  <p className="mt-1 text-slate-300 leading-relaxed italic">"{selectedOrder.notes}"</p>
                </div>
              )}

              {/* Total calculations */}
              <div className="pt-4 border-t border-slate-900 flex justify-between items-center bg-slate-900/10 -mx-6 -mb-6 p-6">
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-500 block">Estado General</span>
                  <div className="mt-1">{getStatusBadge(selectedOrder.status)}</div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 font-bold uppercase block">Monto Total de Orden</span>
                  <span className="text-xl font-black text-white font-heading flex items-center mt-0.5 text-emerald-400 justify-end">
                    {selectedOrder.total_amount.toFixed(2)} €
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
