'use client';

import { useEffect, useState } from 'react';
import { getStores, createStore, updateStore, getStoreHistory } from '@/lib/actions/stores';
import { Store, Product } from '@/types';
import { 
  Store as StoreIcon, Search, Plus, X, MapPin, Phone, User, Mail, ClipboardList, Package, MessageSquare, Compass, AlertTriangle, Save
} from 'lucide-react';

export default function AdminTiendasPage() {
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [zoneFilter, setZoneFilter] = useState('Todas');

  // Slide-over history panel states
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);
  const [historyData, setHistoryData] = useState<any>(null);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Modal create/edit states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editStore, setEditStore] = useState<Store | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [zone, setZone] = useState('Centro');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [notes, setNotes] = useState('');

  const zones = [
    'Todas',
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

  const fetchStores = async () => {
    setLoading(true);
    try {
      const res = await getStores();
      setStores(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStores();
  }, []);

  const handleOpenHistory = async (store: Store) => {
    setSelectedStore(store);
    setLoadingHistory(true);
    try {
      const data = await getStoreHistory(store.id);
      setHistoryData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const openCreateModal = () => {
    setEditStore(null);
    setName('');
    setContactName('');
    setEmail('');
    setPhone('');
    setAddress('');
    setZone('Centro');
    setLatitude('39.46975'); // Defaults centered in Valencia
    setLongitude('-0.37739');
    setNotes('');
    setModalError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (store: Store, e: React.MouseEvent) => {
    e.stopPropagation(); // prevent opening history
    setEditStore(store);
    setName(store.name);
    setContactName(store.contact_name || '');
    setEmail(store.email || '');
    setPhone(store.phone);
    setAddress(store.address);
    setZone(store.zone);
    setLatitude(store.latitude?.toString() || '39.46975');
    setLongitude(store.longitude?.toString() || '-0.37739');
    setNotes(store.notes || '');
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleSaveStore = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    const latNum = parseFloat(latitude);
    const lngNum = parseFloat(longitude);

    if (isNaN(latNum) || isNaN(lngNum)) {
      setModalError('Las coordenadas GPS deben ser números válidos');
      return;
    }

    const payload = {
      name,
      contact_name: contactName,
      email,
      phone,
      address,
      zone,
      latitude: latNum,
      longitude: lngNum,
      notes,
    };

    let res;
    if (editStore) {
      res = await updateStore(editStore.id, payload);
    } else {
      res = await createStore(payload);
    }

    if (res.success) {
      setIsModalOpen(false);
      fetchStores();
    } else {
      setModalError(res.error || 'Error al guardar la tienda');
    }
  };

  const filteredStores = stores.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (s.contact_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                          s.address.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesZone = zoneFilter === 'Todas' || s.zone === zoneFilter;
    return matchesSearch && matchesZone;
  });

  return (
    <div className="space-y-6 relative min-h-[85vh]">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white font-heading">
            Directorio de Tiendas Naturistas
          </h1>
          <p className="text-slate-400 text-xs mt-0.5">
            Gestión integral de clientes en Valencia, ubicación geográfica y análisis de historial de compra.
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 shadow-md shadow-emerald-500/10 hover:shadow-lg hover:shadow-emerald-500/20 transition-all self-start sm:self-center shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[3]" /> Registrar Tienda
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Search */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Buscar por nombre, contacto o dirección..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80 focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/20 outline-none text-white text-xs transition-all placeholder:text-slate-600"
          />
        </div>

        {/* Zones Filter */}
        <div className="md:col-span-2 flex gap-1.5 overflow-x-auto pb-2 md:pb-0 custom-scrollbar select-none">
          {zones.map((z) => (
            <button
              key={z}
              onClick={() => setZoneFilter(z)}
              className={`px-3 py-1.5 rounded-xl text-[10px] font-bold tracking-wide uppercase transition-all whitespace-nowrap ${
                zoneFilter === z
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/10'
                  : 'bg-slate-900/40 border border-slate-850 hover:bg-slate-900 text-slate-400'
              }`}
            >
              {z}
            </button>
          ))}
        </div>
      </div>

      {/* Stores Cards Grid */}
      {loading ? (
        <div className="h-48 flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-slate-900 border-t-emerald-500 rounded-full animate-spin"></div>
        </div>
      ) : filteredStores.length === 0 ? (
        <div className="p-12 text-center text-slate-500 text-xs uppercase tracking-wide border border-dashed border-slate-900 rounded-2xl">
          No hay tiendas registradas para los filtros indicados.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredStores.map((store) => (
            <div 
              key={store.id}
              onClick={() => handleOpenHistory(store)}
              className="glass-card rounded-2xl p-5 border border-slate-900 hover:border-emerald-500/20 transition-all cursor-pointer flex flex-col justify-between group shadow-lg"
            >
              <div>
                <div className="flex justify-between items-start mb-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 group-hover:text-emerald-400 transition-all">
                    <StoreIcon className="w-5 h-5" />
                  </div>
                  <span className="text-[9px] uppercase font-bold px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/20 text-emerald-400">
                    📍 {store.zone}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-white tracking-tight group-hover:text-emerald-400 transition-all leading-snug">{store.name}</h3>
                
                {/* Contact information list */}
                <div className="mt-3.5 space-y-2 text-[11px] text-slate-400 font-medium">
                  {store.contact_name && (
                    <div className="flex items-center gap-2">
                      <User className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>{store.contact_name}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>{store.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span className="truncate">{store.address}</span>
                  </div>
                </div>
              </div>

              {/* Action buttons footer */}
              <div className="mt-5 pt-3.5 border-t border-slate-900/60 flex items-center justify-between">
                <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider group-hover:underline">
                  Ver Historial
                </span>
                <button
                  onClick={(e) => openEditModal(store, e)}
                  className="py-1.5 px-3 rounded-lg border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-900 text-[10px] font-bold uppercase transition-all"
                >
                  Editar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 4. SLIDE-OVER CRM DETAILS PANEL */}
      {selectedStore && (
        <div className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-xl bg-slate-950 border-l border-slate-900 h-full flex flex-col justify-between shadow-2xl relative">
            
            {/* Slide-over Header */}
            <div className="p-6 border-b border-slate-900 flex items-center justify-between bg-slate-950/80 backdrop-blur-md sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-emerald-400 border border-slate-800">
                  <StoreIcon className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white font-heading leading-tight">{selectedStore.name}</h2>
                  <span className="text-[9px] uppercase font-bold text-slate-500">📍 {selectedStore.zone} • Valencia</span>
                </div>
              </div>
              <button
                onClick={() => { setSelectedStore(null); setHistoryData(null); }}
                className="p-1 rounded-lg border border-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Slide-over Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
              
              {/* Store Details Box */}
              <div className="p-4 rounded-xl bg-slate-900/20 border border-slate-900 space-y-3.5 text-xs">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Compass className="w-4 h-4 text-emerald-500" /> Coordenadas e Información
                </h4>
                <div className="grid grid-cols-2 gap-3 text-slate-400 font-medium">
                  <div>
                    <span className="text-[10px] text-slate-600 block">Teléfono</span>
                    <span className="text-white">{selectedStore.phone}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-600 block">Email</span>
                    <span className="text-white truncate block">{selectedStore.email || 'Sin Registrar'}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-[10px] text-slate-600 block">Dirección</span>
                    <span className="text-white">{selectedStore.address}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-600 block">Latitud GPS</span>
                    <span className="text-slate-300 font-mono">{selectedStore.latitude || '39.4697'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-600 block">Longitud GPS</span>
                    <span className="text-slate-300 font-mono">{selectedStore.longitude || '-0.3773'}</span>
                  </div>
                </div>
                {selectedStore.notes && (
                  <div className="pt-3 border-t border-slate-900 text-slate-400">
                    <span className="text-[10px] text-slate-600 block uppercase font-bold">Notas de Entrega</span>
                    <p className="mt-1 text-slate-300 italic leading-relaxed">"{selectedStore.notes}"</p>
                  </div>
                )}
              </div>

              {/* Smart Product Recommendations */}
              {historyData?.recommendations && historyData.recommendations.length > 0 && (
                <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/10 space-y-3">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                    <Package className="w-4 h-4" /> Sugerencias Inteligentes de Compra
                  </h4>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Sugerencias automáticas basadas en la frecuencia del historial de pedidos de esta tienda:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1.5">
                    {historyData.recommendations.map((prod: Product) => (
                      <div 
                        key={prod.id} 
                        className="p-2.5 rounded-lg bg-slate-950 border border-slate-850 hover:border-emerald-500/30 text-center transition-all select-none"
                      >
                        <span className="text-[9px] font-black text-emerald-400 block tracking-tight uppercase truncate">
                          {prod.name.split(' ')[0]}
                        </span>
                        <span className="text-[10px] text-slate-200 block font-bold mt-1">
                          {prod.price.toFixed(2)} € <span className="text-[8px] text-slate-500 font-normal">/{prod.unit}</span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Purchase history list */}
              <div className="space-y-4">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <ClipboardList className="w-4 h-4 text-emerald-500" /> Historial Completo de Pedidos
                </h4>

                {loadingHistory ? (
                  <div className="py-8 flex justify-center">
                    <div className="w-8 h-8 rounded-full border-2 border-slate-900 border-t-emerald-500 animate-spin"></div>
                  </div>
                ) : !historyData?.history || historyData.history.length === 0 ? (
                  <p className="text-center text-slate-600 text-xs py-8 uppercase tracking-wide">
                    Esta tienda no posee historial de pedidos registrados.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {historyData.history.map((ord: any) => (
                      <div 
                        key={ord.id}
                        className="p-4 rounded-xl bg-slate-900/30 border border-slate-900 space-y-3"
                      >
                        <div className="flex justify-between items-start text-xs">
                          <div>
                            <span className="font-bold text-slate-200 uppercase tracking-tight block">
                              Pedido #{ord.id.substring(0, 8)}
                            </span>
                            <span className="text-[10px] text-slate-500 block font-semibold mt-0.5">
                              📅 Fecha: {ord.delivery_date}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="font-bold text-emerald-400 block">{ord.total_amount.toFixed(2)} €</span>
                            <span className={`text-[9px] uppercase font-bold ${
                              ord.status === 'entregado'
                                ? 'text-emerald-400'
                                : ord.status === 'parcial'
                                  ? 'text-amber-500'
                                  : 'text-slate-500'
                            }`}>
                              {ord.status}
                            </span>
                          </div>
                        </div>

                        {/* Items list inside history order */}
                        <div className="pt-2.5 border-t border-slate-900/60 space-y-1.5">
                          {ord.items.map((itm: any) => (
                            <div key={itm.id} className="flex justify-between items-center text-[11px] text-slate-400">
                              <span className="truncate max-w-[250px]">{itm.product_name}</span>
                              <span className="font-bold shrink-0 text-slate-200">
                                {ord.status === 'entregado' ? itm.quantity : `${itm.delivered_qty} de ${itm.quantity}`} {itm.product_unit}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Slide-over Footer close button */}
            <div className="p-4 border-t border-slate-900 bg-slate-950/80 sticky bottom-0 z-10">
              <button
                onClick={() => { setSelectedStore(null); setHistoryData(null); }}
                className="w-full py-2.5 rounded-xl border border-slate-800 text-slate-300 hover:text-white font-bold text-xs uppercase transition-all"
              >
                Cerrar Panel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. STORE FORM DIALOG MODAL (Create/Edit) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card w-full max-w-lg rounded-2xl overflow-hidden relative glow-emerald">
            {/* Decoration line */}
            <div className="h-1 bg-gradient-to-r from-emerald-500 to-teal-500"></div>

            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-900 flex items-center justify-between">
              <h2 className="text-base font-bold text-white font-heading">
                {editStore ? 'Editar Datos del Cliente' : 'Registrar Nueva Tienda'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg border border-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Errors */}
            {modalError && (
              <div className="mx-6 mt-4 p-3 rounded-lg bg-red-950/40 border border-red-500/20 text-red-300 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSaveStore} className="p-6 space-y-4">
              {/* Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-slate-400">Nombre Comercial</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Herbolario La Miel de Oro"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-850 focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/10 outline-none text-white text-xs transition-all"
                />
              </div>

              {/* Contact and Phone */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400">Persona de Contacto</label>
                  <input
                    type="text"
                    placeholder="Ej: Teresa Pérez"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-850 focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/10 outline-none text-white text-xs transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400">Teléfono Móvil</label>
                  <input
                    type="text"
                    required
                    placeholder="+34 600 000 000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-850 focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/10 outline-none text-white text-xs transition-all"
                  />
                </div>
              </div>

              {/* Address and Zone */}
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2 space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400">Dirección Completa</label>
                  <input
                    type="text"
                    required
                    placeholder="Calle Colón, 15, Valencia"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-850 focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/10 outline-none text-white text-xs transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400">Zona Valencia</label>
                  <select
                    value={zone}
                    onChange={(e) => setZone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-850 focus:border-emerald-500/60 outline-none text-white text-xs transition-all"
                  >
                    {zones.slice(1).map((z) => (
                      <option key={z} value={z} className="bg-slate-950">{z}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* GPS Coordinates & Emails */}
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400">Latitud GPS</label>
                  <input
                    type="text"
                    required
                    placeholder="39.4697"
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-850 focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/10 outline-none text-white text-xs transition-all font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400">Longitud GPS</label>
                  <input
                    type="text"
                    required
                    placeholder="-0.3773"
                    value={longitude}
                    onChange={(e) => setLongitude(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-850 focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/10 outline-none text-white text-xs transition-all font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400">Email (Opcional)</label>
                  <input
                    type="email"
                    placeholder="info@cliente.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-850 focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/10 outline-none text-white text-xs transition-all"
                  />
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-slate-400">Instrucciones de Reparto / Horarios</label>
                <textarea
                  rows={2}
                  placeholder="Ej: Entregar solo por las mañanas. El local tiene zona de carga y descarga a 10 metros..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-850 focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/10 outline-none text-white text-xs transition-all placeholder:text-slate-700 resize-none"
                />
              </div>

              {/* Buttons */}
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
                  className="py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1 active:scale-95 transition-all shadow-md shadow-emerald-500/10"
                >
                  <Save className="w-4 h-4" /> Guardar Tienda
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
