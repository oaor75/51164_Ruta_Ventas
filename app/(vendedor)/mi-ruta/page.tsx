'use client';

import { useEffect, useState } from 'react';
import { getRoutes, getRouteById, updateStopStatus } from '@/lib/actions/routes';
import { useAppStore } from '@/store/useAppStore';
import { 
  MapPin, Phone, Check, AlertCircle, RefreshCw, X, Play, ShieldAlert, Award, Compass, Sparkles, ShoppingBag, Eye, Info
} from 'lucide-react';

export default function VendedorRutaPage() {
  const { user, addOfflineDelivery, offlineQueue, clearOfflineQueue } = useAppStore();
  const [route, setRoute] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [networkStatus, setNetworkStatus] = useState<'online' | 'offline'>('online');

  // Interactive Modals
  const [partialStop, setPartialStop] = useState<any | null>(null);
  const [partialQuantities, setPartialQuantities] = useState<{ [itemId: string]: number }>({});
  
  const [failedStop, setFailedStop] = useState<any | null>(null);
  const [failReason, setFailReason] = useState('Tienda cerrada');

  // Monitor online status
  useEffect(() => {
    setNetworkStatus(navigator.onLine ? 'online' : 'offline');
    const handleOnline = () => setNetworkStatus('online');
    const handleOffline = () => setNetworkStatus('offline');
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const fetchRoute = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      const activeRoutes = await getRoutes({ user_id: user.id, date: todayStr });
      
      if (activeRoutes.length > 0) {
        const fullRoute = await getRouteById(activeRoutes[0].id);
        setRoute(fullRoute);
      } else {
        setRoute(null);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoute();
  }, [user]);

  // Synchronize offline queue
  const handleSyncOffline = async () => {
    if (offlineQueue.length === 0 || syncing) return;
    setSyncing(true);
    
    try {
      for (const item of offlineQueue) {
        await updateStopStatus(item.stopId, item.data);
      }
      clearOfflineQueue();
      fetchRoute();
      alert('Sincronización exitosa. Pedidos locales cargados al servidor.');
    } catch (e) {
      alert('Error de sincronización con servidor. Reintentando más tarde.');
    } finally {
      setSyncing(false);
    }
  };

  // 1-CLICK ACTION: DELIVER ALL
  const handleDeliverAll = async (stop: any) => {
    const payload = { status: 'visitado' as const };
    
    if (navigator.onLine) {
      const res = await updateStopStatus(stop.id, payload);
      if (res.success) {
        fetchRoute();
      } else {
        alert(res.error || 'Error al actualizar parada');
      }
    } else {
      // Offline fallback: save to Zustand
      addOfflineDelivery(stop.id, payload);
      
      // Update local state temporarily to satisfy instant feedback
      const updatedStops = route.stops.map((s: any) => 
        s.id === stop.id 
          ? { ...s, status: 'visitado', order: { ...s.order, status: 'entregado' } } 
          : s
      );
      setRoute({ ...route, stops: updatedStops });
      alert('Sin Conexión. Entrega guardada localmente. Se sincronizará al recuperar señal.');
    }
  };

  // OPEN PARTIAL DIALOG
  const handleOpenPartial = (stop: any) => {
    setPartialStop(stop);
    const initialQtys: { [itemId: string]: number } = {};
    stop.order.items.forEach((item: any) => {
      initialQtys[item.id] = item.quantity; // default to ordered quantity
    });
    setPartialQuantities(initialQtys);
  };

  const handleAdjustPartialQty = (itemId: string, max: number, increment: boolean) => {
    const current = partialQuantities[itemId] || 0;
    let nextVal = increment ? current + 1 : current - 1;
    nextVal = Math.max(0, Math.min(max, nextVal));
    setPartialQuantities(prev => ({ ...prev, [itemId]: nextVal }));
  };

  const handleSavePartial = async () => {
    if (!partialStop) return;

    const deliveredItems = Object.entries(partialQuantities).map(([itemId, qty]) => ({
      item_id: itemId,
      delivered_qty: qty,
    }));

    const payload = {
      status: 'visitado' as const,
      delivered_items: deliveredItems,
    };

    if (navigator.onLine) {
      const res = await updateStopStatus(partialStop.id, payload);
      if (res.success) {
        setPartialStop(null);
        fetchRoute();
      } else {
        alert(res.error || 'Error al guardar');
      }
    } else {
      // Offline
      addOfflineDelivery(partialStop.id, payload);
      
      const updatedStops = route.stops.map((s: any) => 
        s.id === partialStop.id 
          ? { ...s, status: 'visitado', order: { ...s.order, status: 'parcial' } } 
          : s
      );
      setRoute({ ...route, stops: updatedStops });
      setPartialStop(null);
      alert('Sin Conexión. Entrega parcial guardada en tablet.');
    }
  };

  // OPEN FAILED DIALOG
  const handleOpenFailed = (stop: any) => {
    setFailedStop(stop);
    setFailReason('Tienda cerrada');
  };

  const handleSaveFailed = async () => {
    if (!failedStop) return;

    const payload = {
      status: 'no_visitado' as const,
      reason: failReason,
    };

    if (navigator.onLine) {
      const res = await updateStopStatus(failedStop.id, payload);
      if (res.success) {
        setFailedStop(null);
        fetchRoute();
      } else {
        alert(res.error || 'Error al registrar parada fallida');
      }
    } else {
      // Offline
      addOfflineDelivery(failedStop.id, payload);
      
      const updatedStops = route.stops.map((s: any) => 
        s.id === failedStop.id 
          ? { ...s, status: 'no_visitado', order: { ...s.order, status: 'pendiente' } } 
          : s
      );
      setRoute({ ...route, stops: updatedStops });
      setFailedStop(null);
      alert('Sin Conexión. Parada fallida guardada en tablet.');
    }
  };

  if (loading) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-slate-900 border-t-emerald-500 rounded-full animate-spin"></div>
        <p className="text-slate-400 text-xs mt-4 animate-pulse uppercase tracking-widest">
          Cargando ruta de despacho...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Network Offline Alert bar */}
      {networkStatus === 'offline' && (
        <div className="p-3.5 rounded-xl bg-amber-950/40 border border-amber-500/20 text-amber-300 text-xs flex items-center justify-between">
          <span className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-500 animate-pulse" />
            <span><strong>MODO OFFLINE ACTIVO:</strong> Las entregas se guardarán en la tablet y se sincronizarán al recuperar señal.</span>
          </span>
        </div>
      )}

      {/* Offline Queue Sync Indicator */}
      {offlineQueue.length > 0 && networkStatus === 'online' && (
        <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/20 text-emerald-300 text-xs flex items-center justify-between">
          <span className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-emerald-400 animate-spin-slow" />
            <span>Tiene <strong className="text-white">{offlineQueue.length} entregas locales</strong> listas para subir a la base de datos.</span>
          </span>
          <button
            onClick={handleSyncOffline}
            disabled={syncing}
            className="py-1 px-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold uppercase text-[10px] tracking-wide"
          >
            {syncing ? 'Subiendo...' : 'Sincronizar'}
          </button>
        </div>
      )}

      {/* Route Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-900 pb-4">
        <div>
          <span className="text-[9px] uppercase font-black text-emerald-400 bg-emerald-950/40 border border-emerald-500/10 px-2.5 py-1 rounded-full">
            🚚 Reparto Activo
          </span>
          <h1 className="text-xl font-bold tracking-tight text-white font-heading mt-2">
            Ruta del Día de {user?.name || 'Vendedor'}
          </h1>
          {route && (
            <p className="text-slate-400 text-xs mt-0.5 flex items-center gap-1 font-medium">
              <MapPin className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              Zona: {route.zone} • {route.date}
            </p>
          )}
        </div>

        {route && (
          <div className="flex flex-col gap-1 w-full sm:max-w-[200px] shrink-0 text-xs font-bold uppercase tracking-wider">
            <div className="flex justify-between text-slate-500 text-[10px]">
              <span>Avance de Ruta</span>
              <span>{route.progress.visited} / {route.progress.total} Visitas</span>
            </div>
            <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800">
              <div 
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all" 
                style={{ width: `${route.progress.percentage}%` }}
              ></div>
            </div>
          </div>
        )}
      </div>

      {/* Main Stops listing */}
      {!route ? (
        <div className="py-16 text-center space-y-3">
          <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 mx-auto">
            <MapPin className="w-8 h-8" />
          </div>
          <h3 className="text-slate-300 font-bold font-heading text-sm">Sin Rutas Asignadas Hoy</h3>
          <p className="text-slate-500 text-xs max-w-xs mx-auto leading-relaxed">
            No tienes rutas planificadas para el día de hoy. Contacta con el administrador del almacén para sincronizar tus pedidos.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {route.stops.map((stop: any) => {
            const isPending = stop.status === 'pendiente';
            const isVisited = stop.status === 'visitado';
            const isFailed = stop.status === 'no_visitado';
            
            return (
              <div 
                key={stop.id}
                className={`glass-card rounded-2xl p-5 border transition-all flex flex-col justify-between ${
                  isVisited 
                    ? 'border-emerald-500/10 opacity-75' 
                    : isFailed 
                      ? 'border-red-500/10'
                      : 'border-slate-900 hover:border-slate-800'
                }`}
              >
                {/* Stop Card Details */}
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-slate-900 border border-slate-850 flex items-center justify-center font-bold font-heading text-xs text-emerald-400">
                        {stop.stop_order}
                      </span>
                      <h3 className="text-base font-bold text-white tracking-tight">{stop.store?.name}</h3>
                      
                      {/* Stop Status Badges */}
                      {isVisited && (
                        <span className="text-[8px] uppercase font-black px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/20 text-emerald-400 flex items-center gap-0.5">
                          <Check className="w-2.5 h-2.5 stroke-[3]" /> Visita Exitosa
                        </span>
                      )}
                      {isFailed && (
                        <span className="text-[8px] uppercase font-black px-2 py-0.5 rounded bg-red-950/60 border border-red-500/20 text-red-400 flex items-center gap-0.5">
                          <X className="w-2.5 h-2.5 stroke-[3]" /> Fallido
                        </span>
                      )}
                    </div>

                    <div className="text-[11px] text-slate-400 font-medium space-y-1">
                      <p className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        {stop.store?.address}
                      </p>
                      <div className="flex gap-4">
                        <a 
                          href={`tel:${stop.store?.phone}`} 
                          className="flex items-center gap-1 text-emerald-400 hover:underline"
                        >
                          <Phone className="w-3.5 h-3.5 shrink-0" />
                          {stop.store?.phone}
                        </a>
                        <a 
                          href={`https://www.google.com/maps/search/?api=1&query=${stop.store?.latitude || 39.47},${stop.store?.longitude || -0.37}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-amber-500 hover:underline"
                        >
                          <Compass className="w-3.5 h-3.5 shrink-0" />
                          Ver GPS Maps
                        </a>
                      </div>
                    </div>

                    {stop.store?.notes && (
                      <p className="text-[10px] text-slate-500 leading-relaxed italic bg-slate-900/30 p-2 rounded-lg border border-slate-900 border-dashed">
                        💡 Notas: {stop.store.notes}
                      </p>
                    )}
                  </div>

                  {/* Order items lists in Stop Card */}
                  <div className="p-4 rounded-xl bg-slate-900/20 border border-slate-900/60 w-full md:max-w-xs shrink-0 space-y-2 text-[11px]">
                    <div className="flex items-center gap-1 text-slate-400 font-bold uppercase text-[9px]">
                      <ShoppingBag className="w-3.5 h-3.5 text-emerald-500" />
                      Detalle de Pedido
                    </div>
                    
                    <div className="divide-y divide-slate-900/50">
                      {stop.order?.items.map((itm: any) => (
                        <div key={itm.id} className="py-1.5 flex justify-between items-center text-slate-400 font-medium">
                          <span className="truncate max-w-[150px]">{itm.product_name}</span>
                          <span className="font-bold text-slate-200">
                            {stop.status === 'pendiente' 
                              ? `${itm.quantity} ${itm.product_unit}`
                              : `${itm.delivered_qty} de ${itm.quantity} ${itm.product_unit}`
                            }
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Stop Card Tactile Actions (Under 3 clics) */}
                {isPending && (
                  <div className="mt-5 pt-4 border-t border-slate-900/60 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <button
                      onClick={() => handleDeliverAll(stop)}
                      className="py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/10 active:scale-95"
                    >
                      <Check className="w-4 h-4 stroke-[3]" /> Entregar Todo
                    </button>
                    
                    <button
                      onClick={() => handleOpenPartial(stop)}
                      className="py-2.5 px-4 rounded-xl border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-900 text-xs font-bold uppercase tracking-wider transition-all active:scale-95 flex items-center justify-center gap-1"
                    >
                      Entrega Parcial
                    </button>
                    
                    <button
                      onClick={() => handleOpenFailed(stop)}
                      className="py-2.5 px-4 rounded-xl border border-red-900/20 bg-red-950/20 text-red-400 hover:bg-red-950/30 hover:text-red-300 text-xs font-bold uppercase tracking-wider transition-all active:scale-95 flex items-center justify-center gap-1"
                    >
                      No Entregado
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* 4. TACTILE PARTIAL ADJUST DIALOG MODAL */}
      {partialStop && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 select-none">
          <div className="glass-card w-full max-w-md rounded-2xl overflow-hidden relative glow-emerald">
            <div className="h-1 bg-gradient-to-r from-emerald-500 to-teal-500"></div>

            <div className="px-6 py-4 border-b border-slate-900 flex items-center justify-between">
              <h2 className="text-sm font-bold text-white font-heading uppercase tracking-wide">
                Ajuste de Entrega Parcial
              </h2>
              <button
                onClick={() => setPartialStop(null)}
                className="p-1 rounded-lg border border-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Especifique las cantidades que ha recibido físicamente la tienda <strong className="text-white">{partialStop.store?.name}</strong>:
              </p>

              <div className="divide-y divide-slate-900 pr-1 max-h-56 overflow-y-auto custom-scrollbar space-y-3 pb-3">
                {partialStop.order?.items.map((item: any) => {
                  const currentQty = partialQuantities[item.id] ?? item.quantity;
                  
                  return (
                    <div key={item.id} className="pt-3 first:pt-0 flex items-center justify-between text-xs font-semibold">
                      <div className="space-y-0.5">
                        <span className="text-slate-200 block truncate max-w-[200px]">{item.product_name}</span>
                        <span className="text-[10px] text-slate-500 font-mono">Pedido: {item.quantity} {item.product_unit}</span>
                      </div>

                      {/* Tactile adjustment counter (large touch targets) */}
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleAdjustPartialQty(item.id, item.quantity, false)}
                          className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 font-black text-sm flex items-center justify-center active:scale-90 select-none"
                        >
                          -
                        </button>
                        <span className="w-12 text-center text-sm font-bold text-white font-sans">
                          {currentQty}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAdjustPartialQty(item.id, item.quantity, true)}
                          className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 font-black text-sm flex items-center justify-center active:scale-90 select-none"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-slate-900 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPartialStop(null)}
                  className="py-2.5 px-4 rounded-xl border border-slate-800 text-slate-400 hover:text-white text-xs font-bold uppercase transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleSavePartial}
                  className="py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-md shadow-emerald-500/10 active:scale-95"
                >
                  Confirmar Ajuste
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. TACTILE FAIL VISITS REASON DIALOG MODAL */}
      {failedStop && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card w-full max-w-sm rounded-2xl overflow-hidden relative">
            <div className="h-1 bg-gradient-to-r from-red-500 to-amber-500"></div>

            <div className="px-6 py-4 border-b border-slate-900 flex items-center justify-between">
              <h2 className="text-sm font-bold text-white font-heading uppercase tracking-wide">
                Registrar Visita Fallida
              </h2>
              <button
                onClick={() => setFailedStop(null)}
                className="p-1 rounded-lg border border-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-[9px] font-bold uppercase text-slate-500">Motivo del Incidente</label>
                <select
                  value={failReason}
                  onChange={(e) => setFailReason(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-850 focus:border-red-500 outline-none text-white text-xs transition-all"
                >
                  <option value="Tienda cerrada">🔒 Tienda Cerrada</option>
                  <option value="Cliente ausente">👤 Cliente Ausente</option>
                  <option value="Rechazó el pedido">❌ Cliente Rechazó Mercancía</option>
                  <option value="Falta de tiempo en ruta">⏳ Sin Tiempo en la Van</option>
                  <option value="Problemas mecánicos furgoneta">⚙️ Avería de Furgoneta</option>
                </select>
              </div>

              <div className="pt-4 border-t border-slate-900 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setFailedStop(null)}
                  className="py-2.5 px-4 rounded-xl border border-slate-800 text-slate-400 hover:text-white text-xs font-bold uppercase transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleSaveFailed}
                  className="py-2.5 px-4 rounded-xl bg-red-500 hover:bg-red-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all active:scale-95"
                >
                  Registrar Fallo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
