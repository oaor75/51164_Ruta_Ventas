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
    <div className="min-h-screen bg-background flex">
      {/* 1. DESKTOP SIDEBAR */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-outline-variant/30 bg-surface-container shrink-0 select-none">
        {/* Brand Logo Header */}
        <div className="h-16 px-6 border-b border-outline-variant/30 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center text-on-primary shadow-sm shadow-primary/20">
            <Leaf className="w-5 h-5 fill-on-primary/10" />
          </div>
          <div className="flex flex-col">
            <span className="font-black tracking-tight text-primary font-heading text-base leading-none">
              Vida Natural
            </span>
            <span className="text-[9px] uppercase font-bold text-on-surface-variant tracking-widest mt-1">
              Gestión Orgánica
            </span>
          </div>
        </div>

        {/* User Card */}
        <div className="p-4 border-b border-outline-variant/30 bg-surface-container-low/40">
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-surface-container-high/60 border border-outline-variant/20">
            <div className="w-9 h-9 rounded-lg bg-secondary-container flex items-center justify-center text-on-secondary-container">
              <User2 className="w-4.5 h-4.5" />
            </div>
            <div className="overflow-hidden">
              <h4 className="text-xs font-semibold text-on-surface truncate">{user?.name || 'Administrador'}</h4>
              <span className="text-[9px] uppercase font-bold text-primary tracking-wider">Administrador</span>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto custom-scrollbar">
          <p className="text-[10px] font-bold text-outline px-2 uppercase tracking-widest mt-2 mb-2">Logística</p>
          {navItems.slice(0, 3).map((item) => {
            const Icon = item.icon;
            const isActive = pathname.startsWith(item.path);

            return (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center gap-3 px-4 py-3.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                  isActive 
                    ? 'bg-primary-container text-on-primary-container border-l-4 border-primary shadow-md shadow-primary/5 translate-x-1'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-variant/40'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-on-primary-container' : 'text-on-surface-variant'}`} />
                {item.name}
              </Link>
            );
          })}

          <p className="text-[10px] font-bold text-outline px-2 uppercase tracking-widest mt-6 mb-2">Administración</p>
          {navItems.slice(3).map((item) => {
            const Icon = item.icon;
            const isActive = pathname.startsWith(item.path);

            return (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center gap-3 px-4 py-3.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                  isActive 
                    ? 'bg-primary-container text-on-primary-container border-l-4 border-primary shadow-md shadow-primary/5 translate-x-1'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-variant/40'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-on-primary-container' : 'text-on-surface-variant'}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Logout Section */}
        <div className="p-4 border-t border-outline-variant/30">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-xs font-bold uppercase tracking-wider text-on-surface-variant hover:text-red-400 hover:bg-red-950/20 border border-transparent hover:border-red-500/10 transition-all"
          >
            <LogOut className="w-4 h-4 text-on-surface-variant hover:text-red-400" />
            Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* 2. MOBILE HEADER & SIDEBAR MENU */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-background/80 backdrop-blur-sm transition-all">
          <div className="fixed inset-y-0 left-0 w-64 bg-surface-container border-r border-outline-variant/30 p-5 flex flex-col justify-between">
            <div>
              {/* Header */}
              <div className="flex items-center justify-between pb-5 border-b border-outline-variant/30">
                <div className="flex items-center gap-2">
                  <Leaf className="w-5 h-5 text-primary" />
                  <span className="font-bold font-heading text-white">Vida Natural</span>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 rounded-lg border border-outline-variant/30 text-on-surface-variant"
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
                      className={`flex items-center gap-3 px-4 py-3.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                        isActive 
                          ? 'bg-primary-container text-on-primary-container border-l-4 border-primary'
                          : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-variant/40'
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
            <div className="border-t border-outline-variant/30 pt-5">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3.5 rounded-lg text-xs font-bold uppercase tracking-wider text-on-surface-variant hover:text-red-400 hover:bg-red-950/20 transition-all"
              >
                <LogOut className="w-4 h-4" />
                Cerrar Sesión
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. MAIN CONTENT WORKSPACE */}
      <div className="flex-1 flex flex-col min-w-0 relative h-screen">
        {/* Top Header */}
        <header className="h-16 border-b border-outline-variant/30 bg-surface-container-low/80 backdrop-blur-md flex items-center justify-between px-4 sm:px-6 z-10 shrink-0">
          <div className="flex items-center gap-3">
            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-variant/40"
            >
              <Menu className="w-6 h-6" />
            </button>
            
            {/* Today's Date */}
            <div className="hidden sm:flex items-center gap-2 text-on-surface-variant text-xs font-semibold uppercase tracking-wider">
              <Calendar className="w-3.5 h-3.5 text-primary" />
              <span>{todayStr}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Valencia location tag */}
            <span className="text-[10px] font-bold tracking-widest text-primary bg-primary-container/20 border border-primary/20 px-2.5 py-1 rounded-full">
              📍 VALENCIA
            </span>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-background custom-scrollbar select-text">
          {children}
        </main>
      </div>
    </div>
  );

}
