'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { logoutUser } from '@/lib/actions/auth';
import { useAppStore } from '@/store/useAppStore';
import { 
  LayoutDashboard, ShoppingCart, Map, Store, Package, LogOut, Menu, X, Leaf, User2, Calendar
} from 'lucide-react';
import Link from 'next/link';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAppStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [todayStr, setTodayStr] = useState('');

  useEffect(() => {
    // Format date in Spanish
    const options: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    setTodayStr(new Date().toLocaleDateString('es-ES', options));
  }, []);

  const handleLogout = async () => {
    await logoutUser();
    logout();
    router.push('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Pedidos', path: '/pedidos', icon: ShoppingCart },
    { name: 'Rutas de Reparto', path: '/rutas', icon: Map },
    { name: 'Directorio de Tiendas', path: '/tiendas', icon: Store },
    { name: 'Catálogo de Productos', path: '/productos', icon: Package },
  ];

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* 1. DESKTOP SIDEBAR */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-slate-900 bg-slate-950/80 backdrop-blur-md shrink-0 select-none">
        {/* Brand Logo Header */}
        <div className="h-16 px-6 border-b border-slate-900 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-950 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Leaf className="w-4 h-4 fill-emerald-400/10" />
          </div>
          <span className="font-bold tracking-tight text-white font-heading text-lg">
            Vida <span className="text-emerald-400">Natural</span>
          </span>
        </div>

        {/* User Card */}
        <div className="p-4 border-b border-slate-900/60 bg-slate-900/20">
          <div className="flex items-center gap-3 p-2 rounded-xl bg-slate-900/40 border border-slate-800/40">
            <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center text-emerald-400">
              <User2 className="w-5 h-5" />
            </div>
            <div className="overflow-hidden">
              <h4 className="text-xs font-semibold text-slate-100 truncate">{user?.name || 'Administrador'}</h4>
              <span className="text-[10px] uppercase font-bold text-emerald-500 tracking-wider">Administrador</span>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname.startsWith(item.path);

            return (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive 
                    ? 'bg-gradient-to-r from-emerald-950/40 to-slate-900/20 text-emerald-400 border border-emerald-500/10 font-semibold shadow-inner shadow-emerald-500/5'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40 border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Logout Section */}
        <div className="p-4 border-t border-slate-900">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-400 hover:text-red-400 hover:bg-red-950/20 border border-transparent hover:border-red-500/10 transition-all"
          >
            <LogOut className="w-4 h-4 text-slate-400 hover:text-red-400" />
            Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* 2. MOBILE HEADER & SIDEBAR MENU */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm transition-all">
          <div className="fixed inset-y-0 left-0 w-64 bg-slate-950 border-r border-slate-900 p-5 flex flex-col justify-between">
            <div>
              {/* Header */}
              <div className="flex items-center justify-between pb-5 border-b border-slate-900">
                <div className="flex items-center gap-2">
                  <Leaf className="w-5 h-5 text-emerald-400" />
                  <span className="font-bold font-heading text-white">Vida Natural</span>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 rounded-lg border border-slate-800 text-slate-400"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Navigation */}
              <nav className="mt-6 space-y-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname.startsWith(item.path);

                  return (
                    <Link
                      key={item.path}
                      href={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-medium transition-all ${
                        isActive 
                          ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-500/10 font-bold'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40 border border-transparent'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {item.name}
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Logout */}
            <div className="border-t border-slate-900 pt-5">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-medium text-slate-400 hover:text-red-400 hover:bg-red-950/20 transition-all"
              >
                <LogOut className="w-4 h-4" />
                Cerrar Sesión
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. MAIN CONTENT WORKSPACE */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Top Header */}
        <header className="h-16 border-b border-slate-900 bg-slate-950/60 backdrop-blur-md flex items-center justify-between px-4 sm:px-6 z-10 shrink-0">
          <div className="flex items-center gap-3">
            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-900/40"
            >
              <Menu className="w-6 h-6" />
            </button>
            
            {/* Today's Date */}
            <div className="hidden sm:flex items-center gap-2 text-slate-500 text-xs font-medium uppercase tracking-wider">
              <Calendar className="w-3.5 h-3.5 text-emerald-500" />
              <span>{todayStr}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Valencia location tag */}
            <span className="text-[10px] font-bold tracking-widest text-emerald-400 uppercase bg-emerald-950/50 border border-emerald-500/20 px-2.5 py-1 rounded-full">
              📍 VALENCIA
            </span>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-950 custom-scrollbar select-text">
          {children}
        </main>
      </div>
    </div>
  );
}
