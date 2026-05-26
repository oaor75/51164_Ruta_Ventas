'use client';

import { useEffect, useState } from 'react';
import { getProducts, createProduct, updateProduct, toggleProductStatus } from '@/lib/actions/products';
import { Product } from '@/types';
import { 
  Package, Search, Plus, X, AlertTriangle, Eye, EyeOff, Save, CheckCircle, Tag, Euro
} from 'lucide-react';

export default function AdminProductosPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Todas');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Frutas y Verduras Orgánicas');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [unit, setUnit] = useState('kg');
  const [stockAlert, setStockAlert] = useState('');

  const categories = [
    'Todas',
    'Frutas y Verduras Orgánicas',
    'Granos y Cereales',
    'Legumbres',
    'Frutos Secos',
    'Productos de Apicultura',
    'Bebidas Vegetales',
    'Suplementos Naturales',
    'Cosmética Natural',
    'Aceites y Condimentos',
    'Otros'
  ];

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await getProducts();
      setProducts(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const openCreateModal = () => {
    setEditProduct(null);
    setName('');
    setCategory('Frutas y Verduras Orgánicas');
    setDescription('');
    setPrice('');
    setUnit('kg');
    setStockAlert('10');
    setModalError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (prod: Product) => {
    setEditProduct(prod);
    setName(prod.name);
    setCategory(prod.category);
    setDescription(prod.description || '');
    setPrice(prod.price.toString());
    setUnit(prod.unit);
    setStockAlert(prod.stock_alert.toString());
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    const priceNum = parseFloat(price);
    const alertNum = parseInt(stockAlert);

    if (isNaN(priceNum) || priceNum <= 0) {
      setModalError('El precio debe ser un número mayor a 0');
      return;
    }
    if (isNaN(alertNum) || alertNum < 0) {
      setModalError('El stock de alerta no puede ser menor a 0');
      return;
    }

    const payload = {
      name,
      category,
      description,
      price: priceNum,
      unit,
      stock_alert: alertNum,
      is_active: editProduct ? editProduct.is_active : true,
    };

    let res;
    if (editProduct) {
      res = await updateProduct(editProduct.id, payload);
    } else {
      res = await createProduct(payload);
    }

    if (res.success) {
      setIsModalOpen(false);
      fetchProducts();
    } else {
      setModalError(res.error || 'Error al guardar el producto');
    }
  };

  const handleToggleStatus = async (id: string) => {
    const res = await toggleProductStatus(id);
    if (res.success) {
      setProducts(prev => 
        prev.map(p => p.id === id ? { ...p, is_active: !p.is_active } : p)
      );
    }
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (p.description || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'Todas' || p.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white font-heading">
            Catálogo de Productos Orgánicos
          </h1>
          <p className="text-slate-400 text-xs mt-0.5">
            Administra los productos de Vida Natural, gestiona precios, stock de alertas y estados.
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 shadow-md shadow-emerald-500/10 hover:shadow-lg hover:shadow-emerald-500/20 transition-all self-start sm:self-center shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[3]" /> Nuevo Producto
        </button>
      </div>

      {/* 1. FILTER BAR */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Search */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Buscar por nombre o descripción..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80 focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/20 outline-none text-white text-xs transition-all placeholder:text-slate-600"
          />
        </div>

        {/* Category Selector */}
        <div className="md:col-span-2 flex gap-1.5 overflow-x-auto pb-2 md:pb-0 custom-scrollbar select-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-xl text-[10px] font-bold tracking-wide uppercase transition-all whitespace-nowrap ${
                categoryFilter === cat
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/10'
                  : 'bg-slate-900/40 border border-slate-850 hover:bg-slate-900 text-slate-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* 2. PRODUCTS GRID */}
      {loading ? (
        <div className="h-48 flex flex-col items-center justify-center">
          <div className="w-10 h-10 rounded-full border-4 border-slate-900 border-t-emerald-500 animate-spin"></div>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="p-12 text-center text-slate-500 text-xs uppercase tracking-wide border border-dashed border-slate-900 rounded-2xl bg-slate-950">
          No se encontraron productos con los filtros seleccionados.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredProducts.map((prod) => (
            <div 
              key={prod.id}
              className={`glass-card rounded-2xl p-5 border border-slate-900/80 flex flex-col justify-between hover:border-emerald-500/10 transition-all ${
                !prod.is_active ? 'opacity-60' : ''
              }`}
            >
              <div>
                {/* Header info */}
                <div className="flex items-start justify-between gap-3 mb-2.5">
                  <span className="text-[9px] uppercase font-bold px-2 py-0.5 rounded bg-slate-900/80 border border-slate-800 text-slate-400 flex items-center gap-1">
                    <Tag className="w-2.5 h-2.5 text-emerald-500" />
                    {prod.category}
                  </span>
                  
                  {/* Stock Alert Warning Badge */}
                  <span className="text-[9px] uppercase font-bold px-2 py-0.5 rounded bg-amber-950/60 border border-amber-500/20 text-amber-400 flex items-center gap-1">
                    <AlertTriangle className="w-2.5 h-2.5 text-amber-500 shrink-0" />
                    Alerta &le; {prod.stock_alert} {prod.unit}
                  </span>
                </div>

                <h3 className="text-base font-bold text-white tracking-tight leading-snug">{prod.name}</h3>
                <p className="text-slate-400 text-[11px] mt-1 line-clamp-2 leading-relaxed">
                  {prod.description || 'Sin descripción detallada.'}
                </p>
              </div>

              {/* Bottom footer values & actions */}
              <div className="mt-5 pt-4 border-t border-slate-900 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 block font-bold uppercase">Precio Distribuidor</span>
                  <span className="text-base font-black text-white font-heading flex items-center mt-0.5 text-emerald-400">
                    {prod.price.toFixed(2)} € <span className="text-[10px] text-slate-400 font-normal ml-0.5">/ {prod.unit}</span>
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {/* Edit Button */}
                  <button
                    onClick={() => openEditModal(prod)}
                    className="py-1.5 px-3 rounded-lg border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-900 transition-all text-[10px] font-bold uppercase active:scale-95"
                  >
                    Editar
                  </button>
                  
                  {/* Toggle Status Button */}
                  <button
                    onClick={() => handleToggleStatus(prod.id)}
                    className={`p-1.5 rounded-lg border transition-all active:scale-95 ${
                      prod.is_active 
                        ? 'border-emerald-500/20 bg-emerald-950/40 text-emerald-400 hover:bg-emerald-500 hover:text-slate-950'
                        : 'border-slate-800 text-slate-500 hover:text-white hover:bg-slate-900'
                    }`}
                    title={prod.is_active ? 'Desactivar Producto' : 'Activar Producto'}
                  >
                    {prod.is_active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 3. PRODUCT FORM DIALOG MODAL (Create/Edit) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card w-full max-w-lg rounded-2xl overflow-hidden relative glow-emerald">
            {/* Top border decor */}
            <div className="h-1 bg-gradient-to-r from-emerald-500 to-teal-500"></div>
            
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-900 flex items-center justify-between">
              <h2 className="text-base font-bold text-white font-heading">
                {editProduct ? 'Editar Producto Orgánico' : 'Agregar Nuevo Producto'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg border border-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Error alerts */}
            {modalError && (
              <div className="mx-6 mt-4 p-3 rounded-lg bg-red-950/40 border border-red-500/20 text-red-300 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            {/* Form Fields */}
            <form onSubmit={handleSaveProduct} className="p-6 space-y-4">
              {/* Product Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-slate-400">Nombre del Producto</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Miel Pura de Azahar"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-850 focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/10 outline-none text-white text-xs transition-all"
                />
              </div>

              {/* Category & Unit */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400">Categoría</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-850 focus:border-emerald-500/60 outline-none text-white text-xs transition-all"
                  >
                    {categories.slice(1).map((cat) => (
                      <option key={cat} value={cat} className="bg-slate-950">{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400">Unidad de Medida</label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-850 focus:border-emerald-500/60 outline-none text-white text-xs transition-all"
                  >
                    <option value="kg" className="bg-slate-950">kg (Kilogramos)</option>
                    <option value="unidad" className="bg-slate-950">unidad (Frasco/Pote)</option>
                    <option value="caja" className="bg-slate-950">caja (Pack)</option>
                    <option value="litro" className="bg-slate-950">litro (Botella)</option>
                  </select>
                </div>
              </div>

              {/* Price & Stock Alert */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400">Precio de Venta (€)</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                      <Euro className="w-3.5 h-3.5" />
                    </div>
                    <input
                      type="number"
                      step="0.01"
                      required
                      placeholder="0.00"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-850 focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/10 outline-none text-white text-xs transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400">Alerta de Stock Mínimo</label>
                  <input
                    type="number"
                    required
                    placeholder="10"
                    value={stockAlert}
                    onChange={(e) => setStockAlert(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-850 focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/10 outline-none text-white text-xs transition-all"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-slate-400">Descripción (Opcional)</label>
                <textarea
                  rows={2.5}
                  placeholder="Detalles sobre su origen ecológico, cultivo o características..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-850 focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/10 outline-none text-white text-xs transition-all placeholder:text-slate-700 resize-none"
                />
              </div>

              {/* Save Footer */}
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
                  <Save className="w-4 h-4" /> Guardar Producto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
