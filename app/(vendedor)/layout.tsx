'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { logoutUser } from '@/lib/actions/auth';
import { useAppStore } from '@/store/useAppStore';
import { MapPin, Truck, LogOut, Leaf, User2 } from 'lucide-react';
import Link from 'next/link';

export default function VendedorLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAppStore();
  const [driverName, setDriverName] = useState('Repartidor');

  useEffect(() => {
    if (user) {
      setDriverName(user.name);
    }
  }, [user]);

  const handleLogout = async () => {
    await logoutUser();
    logout();
    router.push('/login');
  };

  const navLinks = [
    { name: 'Mi Ruta del Día', path: '/mi-ruta', icon: MapPin },
    { name: 'Mi Furgoneta (Inventario)', path: '/inventario', icon: Truck },
  ];

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      {/* 1. Mobile-friendly Top Navigation Header */}
      <header className="h-16 border-b border-slate-900 bg-slate-950/80 backdrop-blur-md flex items-center justify-between px-4 sm:px-6 sticky top-0 z-20 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-950 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Leaf className="w-4 h-4 fill-emerald-400/10" />
          </div>
          <span className="font-bold tracking-tight text-white font-heading text-sm">
            Vida <span className="text-emerald-400">Natural</span>
          </span>
        </div>

        {/* Profile Card and Logout */}
        <div className="flex items-center gap-3">
          <div className="hidden xs:flex items-center gap-2 px-2.5 py-1 rounded-xl bg-slate-900/60 border border-slate-800/80 text-xs">
            <User2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span className="font-semibold text-slate-300 truncate max-w-[100px]">{driverName}</span>
          </div>

          <button
            onClick={handleLogout}
            className="p-2 rounded-xl border border-slate-800 text-slate-400 hover:text-red-400 hover:bg-red-950/20 active:scale-95 transition-all"
            title="Cerrar Sesión"
          >
            <LogOut className="w-4.5 h-4.5" />
          </button>
        </div>
      </header>

      {/* 2. Main Content Workspace */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 pb-24 custom-scrollbar select-text">
        {children}
      </main>

      {/* 3. Mobile Tactile Bottom Bar (Touch Optimizations) */}
      <nav className="fixed bottom-0 inset-x-0 h-16 bg-slate-950/95 backdrop-blur-lg border-t border-slate-900 flex justify-around items-center px-4 z-20 select-none">
        {navLinks.map((link) => {
          const Icon = link.icon;
          const isActive = pathname.startsWith(link.path);

          return (
            <Link
              key={link.path}
              href={link.path}
              className={`flex flex-col items-center justify-center flex-1 h-full py-1 gap-1 text-[10px] font-bold uppercase tracking-wider transition-all active:scale-95 ${
                isActive 
                  ? 'text-emerald-400' 
                  : 'text-slate-500 hover:text-slate-400'
              }`}
            >
              <Icon className={`w-5 h-5 transition-all ${isActive ? 'text-emerald-400 scale-110 drop-shadow-[0_0_8px_rgba(16,185,129,0.3)]' : 'text-slate-500'}`} />
              <span>{link.name.split(' ')[1] || link.name}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
