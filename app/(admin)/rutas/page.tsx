'use client';

import { useEffect, useState } from 'react';
import { getRoutes, createRoute, getSuggestedVanLoad } from '@/lib/actions/routes';
import { getOrders } from '@/lib/actions/orders';
import { getDrivers } from '@/lib/actions/stores';
import { Route } from '@/types';
import { 
  Map, Plus, Search, Calendar, User, MapPin, CheckSquare, Clock, ArrowRight, Play, CheckCircle2, ChevronRight, X, AlertTriangle, Save, ClipboardList, Info
} from 'lucide-react';
import Link from 'next/link';

export default function AdminRutasPage() {
  const [routes, setRoutes] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [pendingOrders, setPendingOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal Create Route States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Form Fields
  const [date, setDate] = useState('');
  const [driverId, setDriverId] = useState('');
  const [zone, setZone] = useState('Ruzafa');
  const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);
  
  // Suggested Load panel state
  const [suggestedLoad, setSuggestedLoad] = useState<any[]>([]);
  const [loadingLoad, setLoadingLoad] = useState(false);
  const [selectedRouteForLoad, setSelectedRouteForLoad] = useState<any>(null);

  const zones = [
    'Centro',
    'Ruzafa',
    'El Carmen',
    'Malvarrosa',
    'Benimaclet',
    'Campanar',
    'Patraix',
    'Quatre Carreres',
    'Algirós',
    'Otros'
  ];

  const fetchLogisticsData = async () => {
    setLoading(true);
    try {
      const routesRes = await getRoutes();
      const driversRes = await getDrivers();
      const ordersRes = await getOrders({ status: 'pendiente' }); // only get pending orders for assignments
      
      setRoutes(routesRes);
      setDrivers(driversRes);
      setPendingOrders(ordersRes);
      
      setDate(new Date().toISOString().split('T')[0]); // Default to today
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogisticsData();
  }, []);

  const handleOpenCreateModal = () => {
    setSelectedOrderIds([]);
    setDriverId('');
    setZone('Ruzafa');
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleToggleOrderSelection = (orderId: string) => {
    setSelectedOrderIds(prev => 
      prev.includes(orderId) 
        ? prev.filter(id => id !== orderId) 
        : [...prev, orderId]
    );
  };

  const handleSaveRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    if (!driverId) {
      setModalError('Debe asignar un conductor/vendedor a esta ruta');
      return;
    }
    if (selectedOrderIds.length === 0) {
      setModalError('Debe seleccionar al menos un pedido pendiente');
      return;
    }

    const payload = {
      user_id: driverId,
      date,
      zone,
      status: 'activa' as const,
      order_ids: selectedOrderIds,
    };

    const res = await createRoute(payload);
    
    if (res.success) {
      setIsModalOpen(false);
      fetchLogisticsData();
    } else {
      setModalError(res.error || 'Error al guardar la ruta');
    }
  };

  const handleViewSuggestedLoad = async (route: any) => {
    setSelectedRouteForLoad(route);
    setLoadingLoad(true);
    try {
      const load = await getSuggestedVanLoad(route.user_id, route.date);
      setSuggestedLoad(load);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingLoad(false);
    }
  };

  // Orders that match selected Zone
  const zoneFilteredOrders = pendingOrders.filter(o => 
    !o.user_id && o.store_zone === zone
  );

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white font-heading">
            Planificador de Rutas Inteligentes
          </h1>
          <p className="text-slate-400 text-xs mt-0.5">
            Crea hojas de ruta, secuenciación automática por coordenadas y sugerencias de inventario en van.
          </p>
        </div>
        <button
          onClick={handleOpenCreateModal}
          className="py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 shadow-md shadow-emerald-500/10 hover:shadow-lg hover:shadow-emerald-500/20 transition-all self-start sm:self-center shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[3]" /> Planificar Ruta
        </button>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT PANEL: ROUTES STATUS */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card rounded-2xl p-6 border border-slate-900 shadow-xl">
            <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <Map className="w-5 h-5 text-emerald-400" />
              Historial de Rutas Activas
            </h3>

            {loading ? (
              <div className="py-12 flex justify-center">
                <div className="w-8 h-8 rounded-full border-2 border-slate-900 border-t-emerald-500 animate-spin"></div>
              </div>
            ) : routes.length === 0 ? (
              <div className="p-12 text-center text-slate-500 text-xs uppercase tracking-wide border border-dashed border-slate-900 rounded-xl">
                No hay rutas registradas. Comience planificando una nueva ruta.
              </div>
            ) : (
              <div className="space-y-4">
                {routes.map((route) => (
                  <div 
                    key={route.id}
                    className="p-5 rounded-2xl bg-slate-900/30 border border-slate-900 flex flex-col md:flex-row md:items-center justify-between gap-5 transition-all hover:border-slate-850"
                  >
                    {/* Route brief */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-100 text-sm">{route.driver_name}</span>
                        <span className={`text-[9px] uppercase font-black px-2 py-0.5 rounded ${
                          route.status === 'en_progreso'
                            ? 'bg-amber-950/60 border border-amber-500/20 text-amber-400 animate-pulse'
                            : route.status === 'completada'
                              ? 'bg-emerald-950/60 border border-emerald-500/20 text-emerald-400'
                              : 'bg-slate-950 border border-slate-800 text-slate-400'
                        }`}>
                          {route.status}
                        </span>
                      </div>
                      
                      <div className="flex gap-4 text-[11px] text-slate-400 font-medium">
                        <span className="flex items-center gap-1">
                          📅 {route.date}
                        </span>
                        <span className="flex items-center gap-1 text-emerald-400">
                          📍 Zona: {route.zone}
                        </span>
                      </div>
                    </div>

                    {/* Progress details */}
                    <div className="flex flex-col gap-1 w-full md:max-w-xs shrink-0">
                      <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase">
                        <span>Progreso de visitas</span>
                        <span>{route.progress.visited} / {route.progress.total} tiendas</span>
                      </div>
                      <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-900">
                        <div 
                          className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all" 
                          style={{ width: `${route.progress.percentage}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* View Load suggestions */}
                    <button
                      onClick={() => handleViewSuggestedLoad(route)}
                      className="py-2 px-3 rounded-xl border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white text-xs font-bold transition-all uppercase self-start md:self-center shrink-0"
                    >
                      Carga Van
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: SUGGESTED VAN LOADING DETAIL */}
        <div className="glass-card rounded-2xl p-6 border border-slate-900 h-fit">
          <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-emerald-400" />
            Conciliación de Carga (Van)
          </h3>

          {selectedRouteForLoad ? (
            <div className="space-y-4">
              <div>
                <span className="text-[10px] text-slate-500 font-bold uppercase block">Ruta Seleccionada</span>
                <div className="font-bold text-slate-200 text-xs mt-0.5">
                  🚚 {selectedRouteForLoad.driver_name} • {selectedRouteForLoad.zone}
                </div>
                <span className="text-[9px] text-slate-500 font-mono block">Fecha: {selectedRouteForLoad.date}</span>
              </div>

              {loadingLoad ? (
                <div className="py-8 flex justify-center">
                  <div className="w-6 h-6 border-2 border-slate-900 border-t-emerald-500 rounded-full animate-spin"></div>
                </div>
              ) : suggestedLoad.length === 0 ? (
                <p className="text-slate-500 text-center text-[11px] uppercase tracking-wide py-8">
                  No hay pedidos pendientes en esta ruta para calcular stock.
                </p>
              ) : (
                <div className="space-y-3 pt-2">
                  <div className="p-3 rounded-xl bg-slate-900/30 border border-slate-900 flex gap-2 text-[10px] text-slate-400">
                    <Info className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                      El <span className="font-bold text-white">Stock Buffer (+10%)</span> asegura que el vendedor tenga margen extra en caso de que las tiendas soliciten adiciones en ruta.
                    </p>
                  </div>

                  <div className="divide-y divide-slate-900/60 font-medium">
                    {suggestedLoad.map((item) => (
                      <div key={item.product_id} className="py-2.5 flex justify-between items-center text-xs">
                        <div className="space-y-0.5">
                          <span className="text-slate-200 font-bold block">{item.product_name}</span>
                          <span className="text-[9px] text-slate-500 font-mono">Neto requerido: {item.suggested_qty} {item.product_unit}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-emerald-400 font-black font-sans block">{item.buffer_qty} {item.product_unit}</span>
                          <span className="text-[9px] text-slate-500 font-medium block">Carga Sugerida</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="py-12 text-center text-slate-600 text-xs border border-dashed border-slate-900 rounded-xl uppercase tracking-wide">
              Seleccione una ruta de la lista para calcular la carga sugerida de la van.
            </div>
          )}
        </div>

      </div>

      {/* 5. PLAN ROUTE FORM MODAL (Create Route) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card w-full max-w-xl rounded-2xl overflow-hidden relative glow-emerald">
            {/* Gradient head */}
            <div className="h-1 bg-gradient-to-r from-emerald-500 to-teal-500"></div>

            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-900 flex items-center justify-between">
              <h2 className="text-base font-bold text-white font-heading">
                Planificar Nueva Ruta de Despacho
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg border border-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalError && (
              <div className="mx-6 mt-4 p-3 rounded-lg bg-red-950/40 border border-red-500/20 text-red-300 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 animate-bounce" />
                <span>{modalError}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSaveRoute} className="p-6 space-y-4">
              
              {/* Configurations inputs */}
              <div className="grid grid-cols-3 gap-4">
                {/* Date */}
                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase text-slate-500">Fecha de Ruta</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-850 focus:border-emerald-500/60 outline-none text-white text-xs transition-all font-mono"
                  />
                </div>

                {/* Driver */}
                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase text-slate-500">Vendedor</label>
                  <select
                    value={driverId}
                    onChange={(e) => setDriverId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-850 focus:border-emerald-500/60 outline-none text-white text-xs transition-all"
                  >
                    <option value="">-- Seleccionar --</option>
                    {drivers.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>

                {/* Zone */}
                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase text-slate-500">Zona de Valencia</label>
                  <select
                    value={zone}
                    onChange={(e) => setZone(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-850 focus:border-emerald-500/60 outline-none text-white text-xs transition-all"
                  >
                    {zones.slice(1).map(z => (
                      <option key={z} value={z} className="bg-slate-950">{z}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Pending Orders Selector for the zone */}
              <div className="space-y-2 pt-2 border-t border-slate-900">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                  <span>Pedidos Pendientes en {zone}</span>
                  <span className="text-[9px] text-slate-600 font-normal">Sincroniza y ordena automáticamente por GPS</span>
                </h4>

                {zoneFilteredOrders.length === 0 ? (
                  <p className="p-6 text-center text-slate-600 text-xs border border-dashed border-slate-900 rounded-xl uppercase tracking-wide bg-slate-950/20">
                    No hay pedidos pendientes sin asignar en la zona {zone} para hoy.
                  </p>
                ) : (
                  <div className="max-h-48 overflow-y-auto custom-scrollbar space-y-2 pr-1">
                    {zoneFilteredOrders.map((order) => (
                      <div
                        key={order.id}
                        onClick={() => handleToggleOrderSelection(order.id)}
                        className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between text-xs ${
                          selectedOrderIds.includes(order.id)
                            ? 'bg-emerald-950/40 border-emerald-500/20 text-white'
                            : 'bg-slate-950 border-slate-850 text-slate-450 hover:bg-slate-900/60'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={selectedOrderIds.includes(order.id)}
                            onChange={() => {}} // handled by div click
                            className="w-4 h-4 accent-emerald-500 shrink-0"
                          />
                          <div className="space-y-0.5">
                            <span className="font-bold block">{order.store_name}</span>
                            <span className="text-[10px] text-slate-500 block truncate max-w-[280px]">📍 {order.store_address}</span>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-bold block">{order.total_amount.toFixed(2)} €</span>
                          <span className="text-[9px] text-slate-500 block">Fecha: {order.delivery_date}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Modal controls */}
              <div className="pt-4 border-t border-slate-900 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="py-2.5 px-4 rounded-xl border border-slate-800 text-slate-400 hover:text-white transition-all text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={selectedOrderIds.length === 0}
                  className="py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1 active:scale-95 transition-all shadow-md shadow-emerald-500/10 disabled:opacity-50 disabled:pointer-events-none"
                >
                  <Save className="w-4 h-4" /> Secuenciar y Crear Ruta
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}
