'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getStores, getDrivers, getStoreHistory } from '@/lib/actions/stores';
import { getProducts } from '@/lib/actions/products';
import { createOrder } from '@/lib/actions/orders';
import { Store, Product } from '@/types';
import { 
  Plus, Trash2, Calendar, User, Store as StoreIcon, AlertTriangle, ArrowLeft, Save, Search, Leaf, CheckCircle
} from 'lucide-react';
import Link from 'next/link';

interface OrderItemInput {
  product_id: string;
  name: string;
  quantity: number;
  unit_price: number;
  unit: string;
  subtotal: number;
}

export default function AdminNuevoPedidoPage() {
  const router = useRouter();
  
  // Catalogs
  const [stores, setStores] = useState<Store[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Selected Store Details & History Recommendations
  const [selectedStoreId, setSelectedStoreId] = useState('');
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);
  const [suggestedProducts, setSuggestedProducts] = useState<Product[]>([]);
  
  // Form Values
  const [deliveryDate, setDeliveryDate] = useState('');
  const [driverId, setDriverId] = useState('');
  const [source, setSource] = useState<'manual' | 'whatsapp' | 'telefono' | 'web'>('manual');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<OrderItemInput[]>([]);
  
  // Product row selector temp values
  const [selectedProductId, setSelectedProductId] = useState('');
  const [tempQuantity, setTempQuantity] = useState('1');

  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<any>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const loadCatalogs = async () => {
      try {
        const storesRes = await getStores();
        const driversRes = await getDrivers();
        const productsRes = await getProducts(true); // load only active products
        
        setStores(storesRes);
        setDrivers(driversRes);
        setProducts(productsRes);
        
        // Default delivery date to tomorrow
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        setDeliveryDate(tomorrow.toISOString().split('T')[0]);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadCatalogs();
  }, []);

  const handleStoreChange = async (storeId: string) => {
    setSelectedStoreId(storeId);
    setSuggestedProducts([]);
    
    if (!storeId) {
      setSelectedStore(null);
      return;
    }

    const store = stores.find(s => s.id === storeId) || null;
    setSelectedStore(store);

    // Fetch store history to load recommendations
    try {
      const history = await getStoreHistory(storeId);
      if (history && history.recommendations) {
        setSuggestedProducts(history.recommendations.filter(Boolean));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddProduct = (prodId = selectedProductId, qtyStr = tempQuantity) => {
    if (!prodId) return;
    
    const prod = products.find(p => p.id === prodId);
    if (!prod) return;

    const qty = parseFloat(qtyStr);
    if (isNaN(qty) || qty <= 0) return;

    // Check if product already exists in item list
    const existingIndex = items.findIndex(itm => itm.product_id === prodId);
    if (existingIndex !== -1) {
      const updated = [...items];
      updated[existingIndex].quantity += qty;
      updated[existingIndex].subtotal = updated[existingIndex].quantity * updated[existingIndex].unit_price;
      setItems(updated);
    } else {
      setItems([
        ...items,
        {
          product_id: prodId,
          name: prod.name,
          quantity: qty,
          unit_price: prod.price,
          unit: prod.unit,
          subtotal: qty * prod.price,
        }
      ]);
    }

    // Reset selectors
    setSelectedProductId('');
    setTempQuantity('1');
  };

  const handleRemoveProduct = (index: number) => {
    setItems(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleQtyChange = (index: number, val: string) => {
    const qty = parseFloat(val);
    if (isNaN(qty) || qty <= 0) return;

    const updated = [...items];
    updated[index].quantity = qty;
    updated[index].subtotal = qty * updated[index].unit_price;
    setItems(updated);
  };

  const handleSaveOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});
    
    if (!selectedStoreId) {
      setFormError('Debe seleccionar una tienda naturista cliente');
      return;
    }
    if (items.length === 0) {
      setFormError('El pedido debe contener al menos un producto');
      return;
    }

    setIsSubmitting(true);

    const payload = {
      store_id: selectedStoreId,
      user_id: driverId || '00000000-0000-0000-0000-000000000000', // Unassigned defaults
      order_date: new Date().toISOString().split('T')[0], // Ordered today
      delivery_date: deliveryDate,
      status: 'pendiente' as const,
      notes,
      source,
      items: items.map(itm => ({
        product_id: itm.product_id,
        quantity: itm.quantity,
        unit_price: itm.unit_price,
        delivered_qty: 0,
      }))
    };

    try {
      const res = await createOrder(payload);
      if (res.success) {
        router.push('/pedidos');
      } else {
        setFormError(res.error || 'Error al registrar pedido');
        if (res.fieldErrors) {
          setFieldErrors(res.fieldErrors);
        }
      }
    } catch (err) {
      setFormError('Error inesperado al guardar el pedido');
    } finally {
      setIsSubmitting(false);
    }
  };

  const orderTotal = items.reduce((sum, itm) => sum + itm.subtotal, 0);

  if (loading) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-slate-900 border-t-emerald-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Title */}
      <div className="flex items-center gap-3">
        <Link
          href="/pedidos"
          className="p-2 rounded-lg border border-slate-800 text-slate-400 hover:text-white transition-all active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white font-heading">
            Registrar Nuevo Pedido
          </h1>
          <p className="text-slate-400 text-xs mt-0.5">
            Ingreso manual o telefónico de pedidos de Vida Natural.
          </p>
        </div>
      </div>

      {formError && (
        <div className="p-4 rounded-xl bg-red-950/40 border border-red-500/20 text-red-300 text-xs flex items-center gap-2.5">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      {/* Main Grid */}
      <form onSubmit={handleSaveOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: CLIENT & CONFIGS */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-card rounded-2xl p-5 border border-slate-900 space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider border-b border-slate-900 pb-2">
              Datos del Cliente
            </h3>

            {/* Store Autocomplete */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase text-slate-400">Tienda Naturista</label>
              <select
                value={selectedStoreId}
                onChange={(e) => handleStoreChange(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-850 focus:border-emerald-500/60 outline-none text-white text-xs transition-all"
              >
                <option value="">-- Buscar Tienda Naturista --</option>
                {stores.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} ({s.zone})</option>
                ))}
              </select>
            </div>

            {/* Selected Store Cards Info */}
            {selectedStore && (
              <div className="p-3.5 rounded-xl bg-slate-900/40 border border-slate-850/60 space-y-2 text-[11px] text-slate-400">
                <div className="flex items-center gap-1 text-slate-300 font-bold uppercase text-[9px] text-emerald-400">
                  <StoreIcon className="w-3.5 h-3.5" /> Ficha de Tienda
                </div>
                <div>
                  <span className="text-slate-500 block uppercase text-[8px] font-bold">Zona de Reparto</span>
                  <span className="text-white font-semibold">📍 {selectedStore.zone}</span>
                </div>
                <div>
                  <span className="text-slate-500 block uppercase text-[8px] font-bold">Dirección</span>
                  <span className="text-white truncate block">{selectedStore.address}</span>
                </div>
                {selectedStore.notes && (
                  <div className="pt-2 border-t border-slate-900/60 leading-relaxed italic">
                    "{selectedStore.notes}"
                  </div>
                )}
              </div>
            )}

            {/* Order configurations */}
            <div className="space-y-4 pt-2 border-t border-slate-900">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Configuración del Pedido
              </h3>

              {/* Delivery Date */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-emerald-500" /> Fecha de Entrega
                </label>
                <input
                  type="date"
                  required
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-850 focus:border-emerald-500/60 outline-none text-white text-xs transition-all font-mono"
                />
              </div>

              {/* Channel/Source */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase text-slate-400">Canal de Pedido</label>
                <select
                  value={source}
                  onChange={(e: any) => setSource(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-850 focus:border-emerald-500/60 outline-none text-white text-xs transition-all"
                >
                  <option value="manual">💼 Manual (Administrador)</option>
                  <option value="telefono">📞 Llamada Telefónica</option>
                  <option value="whatsapp">🟢 WhatsApp Business</option>
                  <option value="web">🌐 Portal Web Cliente</option>
                </select>
              </div>

              {/* Assigned Vendedor */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-emerald-500" /> Vendedor Asignado
                </label>
                <select
                  value={driverId}
                  onChange={(e) => setDriverId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-850 focus:border-emerald-500/60 outline-none text-white text-xs transition-all"
                >
                  <option value="">-- Sin Asignar (Alerta de Rutas) --</option>
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: ITEMS CATALOG ADDER & OVERALL TOTAL */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card rounded-2xl p-6 border border-slate-900 flex flex-col justify-between min-h-[500px]">
            
            {/* Dynamic Items Builder */}
            <div className="space-y-5">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider border-b border-slate-900 pb-2 flex items-center justify-between">
                <span>Líneas de Pedido</span>
                <span className="text-[10px] text-slate-500 font-normal">Cantidad total calculada automáticamente</span>
              </h3>

              {/* Smart Product Recommendations Box (Interactive Autofill!) */}
              {suggestedProducts.length > 0 && (
                <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-500/10 space-y-2">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-400 block flex items-center gap-1">
                    <Leaf className="w-3.5 h-3.5" /> Recomendaciones por Historial de Tienda
                  </span>
                  <div className="flex gap-2 flex-wrap">
                    {suggestedProducts.map((prod) => (
                      <button
                        key={prod.id}
                        type="button"
                        onClick={() => handleAddProduct(prod.id, '5')} // default adds 5 units
                        className="py-1 px-2.5 rounded-lg bg-slate-950 border border-slate-850 hover:border-emerald-500/35 text-[10px] font-semibold text-slate-300 hover:text-emerald-400 flex items-center gap-1 transition-all"
                      >
                        + 5 {prod.name.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Products Catalog Row Adder */}
              <div className="p-4 rounded-xl bg-slate-900/20 border border-slate-850 flex flex-col sm:flex-row items-end gap-3">
                <div className="flex-1 w-full space-y-1">
                  <label className="text-[9px] font-bold uppercase text-slate-500">Seleccionar Producto del Catálogo</label>
                  <select
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-850 focus:border-emerald-500/60 outline-none text-white text-xs transition-all"
                  >
                    <option value="">-- Buscar Producto Orgánico --</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>{p.name} ({p.price.toFixed(2)}€/{p.unit})</option>
                    ))}
                  </select>
                </div>

                <div className="w-full sm:w-24 space-y-1">
                  <label className="text-[9px] font-bold uppercase text-slate-500">Cantidad</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={tempQuantity}
                    onChange={(e) => setTempQuantity(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-850 focus:border-emerald-500/60 outline-none text-white text-xs transition-all font-mono"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => handleAddProduct()}
                  disabled={!selectedProductId}
                  className="py-2.5 px-4 rounded-xl bg-emerald-950 border border-emerald-500/20 hover:bg-emerald-500 hover:text-slate-950 text-emerald-400 font-bold text-xs flex items-center justify-center gap-1 transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none w-full sm:w-auto"
                >
                  Agregar
                </button>
              </div>

              {/* Items List Table */}
              {items.length === 0 ? (
                <div className="p-8 text-center text-slate-600 text-xs border border-dashed border-slate-900 rounded-xl uppercase tracking-wide">
                  Sin productos agregados al pedido.
                </div>
              ) : (
                <div className="rounded-xl border border-slate-900 bg-slate-950 overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-900 bg-slate-900/30 text-[9px] font-bold text-slate-500 uppercase tracking-wide">
                        <th className="py-2.5 px-4">Producto</th>
                        <th className="py-2.5 px-4 text-center">Cantidad</th>
                        <th className="py-2.5 px-4 text-right">Precio Unitario</th>
                        <th className="py-2.5 px-4 text-right">Subtotal</th>
                        <th className="py-2.5 px-4 text-center">Remover</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900/40 text-xs text-slate-400">
                      {items.map((item, idx) => (
                        <tr key={item.product_id} className="hover:bg-slate-900/10 transition-all font-medium">
                          <td className="py-3 px-4 text-slate-200">{item.name}</td>
                          <td className="py-3 px-4 text-center">
                            <input
                              type="number"
                              step="0.1"
                              value={item.quantity}
                              onChange={(e) => handleQtyChange(idx, e.target.value)}
                              className="w-16 px-2 py-1 rounded bg-slate-950 border border-slate-900 outline-none text-center text-white font-mono"
                            />
                            <span className="text-[10px] text-slate-500 ml-1">({item.unit})</span>
                          </td>
                          <td className="py-3 px-4 text-right font-mono">{item.unit_price.toFixed(2)} €</td>
                          <td className="py-3 px-4 text-right font-bold text-white font-mono">{item.subtotal.toFixed(2)} €</td>
                          <td className="py-3 px-4 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveProduct(idx)}
                              className="p-1 rounded text-slate-500 hover:text-red-400 transition-all"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Order Notes */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-slate-400">Notas Adicionales del Pedido</label>
                <textarea
                  rows={2}
                  placeholder="Ej: Pedir que llamen antes al timbre lateral..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-850 focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/10 outline-none text-white text-xs transition-all placeholder:text-slate-700 resize-none"
                />
              </div>
            </div>

            {/* Calculations & Submit Footer */}
            <div className="pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
              <div className="text-center sm:text-left">
                <span className="text-[9px] uppercase font-bold text-slate-500 block">Total Recalculado</span>
                <span className="text-2xl font-black text-white font-heading text-emerald-400 mt-0.5 block">
                  {orderTotal.toFixed(2)} €
                </span>
              </div>
              
              <div className="flex gap-2.5 w-full sm:w-auto">
                <Link
                  href="/pedidos"
                  className="w-full sm:w-auto py-2.5 px-4 rounded-xl border border-slate-800 text-slate-400 hover:text-white font-bold text-xs uppercase transition-all text-center"
                >
                  Cancelar
                </Link>
                <button
                  type="submit"
                  disabled={isSubmitting || items.length === 0}
                  className="w-full sm:w-auto py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 shadow-md shadow-emerald-500/10 disabled:opacity-50 disabled:pointer-events-none transition-all shrink-0"
                >
                  {isSubmitting ? (
                    <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <Save className="w-4 h-4" /> Registrar Pedido
                    </>
                  )}
                </button>
              </div>
            </div>

          </div>
        </div>

      </form>
    </div>
  );
}
