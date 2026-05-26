'use client';

import { useEffect, useState } from 'react';
import { getVanInventory, getSuggestedVanLoad, loadVanInventory } from '@/lib/actions/routes';
import { useAppStore } from '@/store/useAppStore';
import { 
  Truck, ClipboardCheck, AlertTriangle, RefreshCw, Layers, Sparkles, Check, CheckCircle2, ChevronRight, Info
} from 'lucide-react';

export default function VendedorInventarioPage() {
  const { user } = useAppStore();
  const [inventory, setInventory] = useState<any[]>([]);
  const [suggestedLoad, setSuggestedLoad] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refilling, setRefilling] = useState(false);
  const [showLoadWizard, setShowLoadWizard] = useState(false);

  const fetchInventoryData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      const inv = await getVanInventory(user.id, todayStr);
      setInventory(inv);

      // Fetch suggested load to check if they need a refill
      const suggest = await getSuggestedVanLoad(user.id, todayStr);
      setSuggestedLoad(suggest);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventoryData();
  }, [user]);

  // AUTO LOAD / REFILL VAN INVENTORY
  const handleLoadVan = async () => {
    if (!user || suggestedLoad.length === 0 || refilling) return;
    setRefilling(true);

    const todayStr = new Date().toISOString().split('T')[0];
    const items = suggestedLoad.map(item => ({
      product_id: item.product_id,
      quantity: item.buffer_qty, // load the safety buffer quantity
    }));

    const payload = {
      user_id: user.id,
      date: todayStr,
      items,
    };

    try {
      const res = await loadVanInventory(payload);
      if (res.success) {
        setShowLoadWizard(false);
        fetchInventoryData();
        alert('🚚 Furgoneta cargada con éxito. Listo para el reparto.');
      } else {
        alert(res.error || 'Error al cargar furgoneta');
      }
    } catch (e) {
      alert('Error inesperado al cargar inventario');
    } finally {
      setRefilling(false);
    }
  };

  if (loading) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-slate-900 border-t-emerald-500 rounded-full animate-spin"></div>
        <p className="text-slate-400 text-xs mt-4 animate-pulse uppercase tracking-widest">
          Sincronizando inventario de furgoneta...
        </p>
      </div>
    );
  }

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-900 pb-4">
        <div>
          <span className="text-[9px] uppercase font-black text-emerald-400 bg-emerald-950/40 border border-emerald-500/10 px-2.5 py-1 rounded-full">
            📦 Control de Carga
          </span>
          <h1 className="text-xl font-bold tracking-tight text-white font-heading mt-2">
            Mi Furgoneta (Stock)
          </h1>
          <p className="text-slate-400 text-xs mt-0.5 font-medium">
            Fecha de inventario conciliado: <span className="font-mono text-emerald-400">{todayStr}</span>
          </p>
        </div>

        {/* Load Stock Wizard Trigger */}
        {suggestedLoad.length > 0 && inventory.length === 0 && (
          <button
            onClick={() => setShowLoadWizard(true)}
            className="py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 active:scale-95 shadow-md shadow-emerald-500/10 transition-all self-start sm:self-center"
          >
            <Layers className="w-4 h-4" /> Cargar Furgoneta
          </button>
        )}
      </div>

      {/* Suggested Loading Wizard Panel */}
      {showLoadWizard && (
        <div className="glass-card rounded-2xl p-5 border border-emerald-500/20 bg-emerald-950/5 relative overflow-hidden animate-pulse-slow">
          <div className="absolute top-0 inset-x-0 h-0.5 bg-emerald-500/40"></div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-400" />
            Cargador Inteligente de Furgoneta
          </h3>
          <p className="text-slate-400 text-[11px] leading-relaxed mt-2">
            El sistema ha calculado el stock óptimo que necesitas cargar hoy según tus paradas asignadas, incluyendo un <span className="text-emerald-400 font-bold">+10% de stock buffer de seguridad</span>:
          </p>

          <div className="mt-4 space-y-2 border-t border-b border-emerald-500/10 py-3.5 divide-y divide-emerald-950 font-medium">
            {suggestedLoad.map((item) => (
              <div key={item.product_id} className="pt-2 first:pt-0 flex justify-between items-center text-xs">
                <span className="text-slate-200">{item.product_name}</span>
                <span className="font-bold text-white shrink-0">
                  {item.buffer_qty} {item.product_unit} <span className="text-[10px] text-slate-500 font-normal">({item.suggested_qty} neto)</span>
                </span>
              </div>
            ))}
          </div>

          <div className="mt-5 flex gap-2.5 justify-end">
            <button
              onClick={() => setShowLoadWizard(false)}
              className="py-2 px-3 rounded-lg border border-slate-800 text-slate-400 hover:text-white text-xs font-semibold uppercase"
            >
              Cancelar
            </button>
            <button
              onClick={handleLoadVan}
              disabled={refilling}
              className="py-2 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase flex items-center gap-1.5 active:scale-95"
            >
              {refilling ? 'Cargando furgoneta...' : 'Confirmar Carga'}
            </button>
          </div>
        </div>
      )}

      {/* Main Stock Inventory List */}
      {inventory.length === 0 ? (
        <div className="py-16 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 mx-auto">
            <Truck className="w-8 h-8" />
          </div>
          <h3 className="text-slate-300 font-bold font-heading text-sm">Furgoneta Vacía</h3>
          <p className="text-slate-500 text-xs max-w-xs mx-auto leading-relaxed">
            No tienes inventario cargado para el día de hoy en tu furgoneta. Utiliza el "Cargador Inteligente" superior o solicita la carga en el muelle del almacén.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          
          <div className="p-3.5 rounded-xl bg-slate-900/20 border border-slate-900 flex gap-2.5 text-xs text-slate-400 font-medium leading-relaxed">
            <Info className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <p>
              El stock restante se descuenta automáticamente a medida que confirmas entregas exitosas (o parciales) en la pestaña <span className="text-emerald-400 font-bold">"Mi Ruta"</span>.
            </p>
          </div>

          <div className="glass-card rounded-2xl border border-slate-900 overflow-hidden">
            <div className="divide-y divide-slate-900">
              {inventory.map((item) => {
                const isLow = item.quantity <= item.product_stock_alert;

                return (
                  <div 
                    key={item.id}
                    className="p-4 flex items-center justify-between transition-all hover:bg-slate-900/10"
                  >
                    <div className="space-y-1 pr-4">
                      <h3 className="text-sm font-bold text-white tracking-tight">{item.product_name}</h3>
                      <span className="text-[9px] uppercase font-bold text-slate-500 block">
                        Categoría: {item.product_category}
                      </span>
                    </div>

                    <div className="text-right shrink-0 flex items-center gap-4 font-bold font-sans">
                      {isLow && (
                        <span className="text-[8px] uppercase font-black px-2 py-0.5 rounded bg-amber-950/60 border border-amber-500/20 text-amber-400 flex items-center gap-0.5 animate-pulse">
                          <AlertTriangle className="w-2.5 h-2.5" /> Stock Bajo
                        </span>
                      )}

                      <div>
                        <span className="text-lg font-black text-white">{item.quantity}</span>
                        <span className="text-[10px] text-slate-500 font-normal ml-0.5"> / {item.product_unit}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
