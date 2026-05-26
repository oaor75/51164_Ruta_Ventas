'use client';

import { useEffect, useState } from 'react';
import { getDashboardStats, getAlerts, getRouteById } from '@/lib/actions/routes';
import ValenciaMapSimulator from '@/components/maps/ValenciaMapSimulator';
import { 
  TrendingUp, Truck, AlertTriangle, ClipboardList, CheckCircle, Clock, MapPin, ChevronRight, PackageCheck, Thermometer
} from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [alerts, setAlerts] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Selected route coordinates for map simulator
  const [mapStops, setMapStops] = useState<any[]>([]);
  const [selectedRouteName, setSelectedRouteName] = useState('Central - Valencia');
  const [selectedDriverName, setSelectedDriverName] = useState('Mateo Torres');

  const fetchDashboardData = async () => {
    try {
      const statsRes = await getDashboardStats();
      const alertsRes = await getAlerts();
      setStats(statsRes);
      setAlerts(alertsRes);

      // If there are active routes, load the first route in the map by default
      if (statsRes.routes && statsRes.routes.length > 0) {
        const routeId = statsRes.routes[0].id;
        const fullRoute = await getRouteById(routeId);
        if (fullRoute && fullRoute.stops) {
          const formattedStops = fullRoute.stops.map((stop: any) => ({
            id: stop.id,
            name: stop.store?.name || 'Tienda',
            zone: stop.store?.zone || 'Zona',
            lat: stop.store?.latitude || 50,
            lng: stop.store?.longitude || 50,
            status: stop.status,
            order: stop.stop_order,
          }));
          setMapStops(formattedStops);
          setSelectedRouteName(fullRoute.zone);
          setSelectedDriverName(fullRoute.driver?.name || 'Vendedor');
        }
      }
    } catch (err) {
      console.error('Error fetching dashboard stats', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleSelectRouteForMap = async (routeId: string, zoneName: string, driverName: string) => {
    setLoading(true);
    try {
      const fullRoute = await getRouteById(routeId);
      if (fullRoute && fullRoute.stops) {
        const formattedStops = fullRoute.stops.map((stop: any) => ({
          id: stop.id,
          name: stop.store?.name || 'Tienda',
          zone: stop.store?.zone || 'Zona',
          lat: stop.store?.latitude || 50,
          lng: stop.store?.longitude || 50,
          status: stop.status,
          order: stop.stop_order,
        }));
        setMapStops(formattedStops);
        setSelectedRouteName(zoneName);
        setSelectedDriverName(driverName);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !stats) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-4 border-emerald-500/10 border-t-emerald-400 animate-spin"></div>
        </div>
        <p className="text-slate-400 text-xs tracking-wider uppercase mt-4 animate-pulse">
          Analizando telemetría y cargando KPIs...
        </p>
      </div>
    );
  }

  const kpis = stats?.kpis || { total: 0, delivered: 0, pending: 0, revenue: 0 };
  const routes = stats?.routes || [];
  const recentOrders = stats?.recentOrders || [];

  return (
    <div className="space-y-6">
      {/* Page Title Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white font-heading">
          Resumen General de Operaciones
        </h1>
        <p className="text-slate-400 text-xs mt-0.5">
          Estadísticas operativas de distribución y ventas para el día de hoy en Valencia.
        </p>
      </div>

      {/* 1. KPIs BOARD */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI: TOTAL REVENUE */}
        <div className="glass-card rounded-2xl p-5 border border-slate-900/60 flex items-center justify-between relative overflow-hidden">
          <div className="absolute right-0 bottom-0 translate-x-3 translate-y-3 opacity-[0.03] select-none text-emerald-400">
            <TrendingUp className="w-24 h-24" />
          </div>
          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Facturación Hoy</span>
            <h2 className="text-2xl font-bold tracking-tight text-white font-heading">{kpis.revenue.toFixed(2)} €</h2>
            <span className="text-[10px] text-emerald-400 font-medium block">Estimado en base a entregas</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-950/60 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        {/* KPI: TOTAL ORDERS */}
        <div className="glass-card rounded-2xl p-5 border border-slate-900/60 flex items-center justify-between relative overflow-hidden">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Pedidos Totales</span>
            <h2 className="text-2xl font-bold tracking-tight text-white font-heading">{kpis.total}</h2>
            <span className="text-[10px] text-slate-400 font-medium block">Pedidos agendados para hoy</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-slate-900/60 border border-slate-800/80 flex items-center justify-center text-slate-300">
            <ClipboardList className="w-6 h-6" />
          </div>
        </div>

        {/* KPI: DELIVERED */}
        <div className="glass-card rounded-2xl p-5 border border-slate-900/60 flex items-center justify-between relative overflow-hidden">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Entregados</span>
            <h2 className="text-2xl font-bold tracking-tight text-white font-heading">{kpis.delivered}</h2>
            <span className="text-[10px] text-emerald-400 font-medium block">
              {kpis.total > 0 ? Math.round((kpis.delivered / kpis.total) * 100) : 0}% Completado
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-950/60 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <CheckCircle className="w-6 h-6" />
          </div>
        </div>

        {/* KPI: PENDING */}
        <div className="glass-card rounded-2xl p-5 border border-slate-900/60 flex items-center justify-between relative overflow-hidden">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Pendientes / En Ruta</span>
            <h2 className="text-2xl font-bold tracking-tight text-white font-heading">{kpis.pending}</h2>
            <span className="text-[10px] text-amber-500 font-medium block">Furgonetas en distribución</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-950/40 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Clock className="w-6 h-6 animate-pulse" />
          </div>
        </div>
      </div>

      {/* 2. ALERTS CORNER */}
      {((alerts?.unassignedCount || 0) > 0) && (
        <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/10 text-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-500 animate-bounce" />
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider">Atención Operativa</h4>
              <p className="text-slate-400 text-xs mt-0.5">
                Hay <span className="font-bold text-amber-400">{alerts.unassignedCount} pedidos pendientes</span> de hoy que no han sido asignados a ningún repartidor ni incluidos en ninguna ruta.
              </p>
            </div>
          </div>
          <Link
            href="/rutas"
            className="py-2 px-4 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-400 active:scale-95 transition-all text-center self-start sm:self-center"
          >
            Organizar Rutas
          </Link>
        </div>
      )}

      {/* 3. LIVE ROUTE TRACKER MAP */}
      <ValenciaMapSimulator 
        stops={mapStops} 
        activeRouteName={selectedRouteName}
        driverName={selectedDriverName}
      />

      {/* 4. DETAILS SECTION: ROUTES & RECENT ORDERS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Table of active routes today */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-6 border border-slate-900/60 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <Truck className="w-5 h-5 text-emerald-400" />
              Estado de Furgonetas y Reparto
            </h3>
            
            {routes.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-xs uppercase tracking-wide border border-dashed border-slate-900 rounded-xl">
                No hay rutas activas para el día de hoy.
              </div>
            ) : (
              <div className="space-y-4">
                {routes.map((route: any) => (
                  <div 
                    key={route.id}
                    className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 hover:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-100">{route.driver_name}</span>
                        <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded ${
                          route.status === 'en_progreso'
                            ? 'bg-amber-950/60 border border-amber-500/20 text-amber-400 animate-pulse'
                            : route.status === 'completada'
                              ? 'bg-emerald-950/60 border border-emerald-500/20 text-emerald-400'
                              : 'bg-slate-950 border border-slate-800 text-slate-400'
                        }`}>
                          {route.status}
                        </span>
                      </div>
                      <p className="text-slate-400 text-xs flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        Valencia • {route.zone}
                      </p>
                    </div>

                    {/* Progress Bar */}
                    <div className="flex-1 max-w-xs space-y-1">
                      <div className="flex justify-between text-[10px] font-bold text-slate-400">
                        <span>Progreso</span>
                        <span>{route.completed} / {route.total} Tiendas</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-emerald-500 rounded-full transition-all duration-500" 
                          style={{ width: `${route.percentage}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Active Track button */}
                    <button
                      onClick={() => handleSelectRouteForMap(route.id, route.zone, route.driver_name)}
                      className="py-1.5 px-3 rounded-lg border border-emerald-500/20 bg-emerald-950/40 text-emerald-400 hover:bg-emerald-500 hover:text-slate-950 transition-all text-xs font-bold self-start sm:self-center"
                    >
                      Track Live
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent orders */}
        <div className="glass-card rounded-2xl p-6 border border-slate-900/60">
          <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
            <PackageCheck className="w-5 h-5 text-emerald-400" />
            Últimos Pedidos
          </h3>

          {recentOrders.length === 0 ? (
            <p className="text-slate-500 text-center text-xs py-8 uppercase tracking-wide">
              No hay pedidos registrados.
            </p>
          ) : (
            <div className="divide-y divide-slate-900">
              {recentOrders.map((order: any) => (
                <div key={order.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between text-xs">
                  <div className="space-y-0.5 overflow-hidden">
                    <span className="font-semibold text-slate-200 block truncate">{order.store_name}</span>
                    <span className="text-[10px] text-slate-500 block">{order.date}</span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-bold text-slate-100 block">{order.total.toFixed(2)} €</span>
                    <span className={`text-[9px] uppercase font-bold ${
                      order.status === 'entregado'
                        ? 'text-emerald-400'
                        : order.status === 'parcial'
                          ? 'text-amber-500'
                          : order.status === 'en_ruta'
                            ? 'text-cyan-400'
                            : 'text-slate-500'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          <Link
            href="/pedidos"
            className="w-full mt-4 py-2.5 rounded-xl border border-slate-900 hover:border-slate-800 text-slate-400 hover:text-slate-200 text-xs font-bold text-center flex items-center justify-center gap-1 transition-all active:scale-[0.98]"
          >
            Ver todos los pedidos <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
