'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { loginUser } from '@/lib/actions/auth';
import { useAppStore } from '@/store/useAppStore';
import { KeyRound, Mail, ShieldAlert, Leaf, Compass } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const login = useAppStore((state) => state.login);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<any>({});

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setFieldErrors({});

    try {
      const res = await loginUser({ email, password });
      
      if (res.success && res.user) {
        // Update Zustand Global Store
        login(res.user);
        
        // Dynamic redirect based on role
        if (res.user.role === 'admin') {
          router.push('/dashboard');
        } else {
          router.push('/mi-ruta');
        }
      } else {
        setError(res.error || 'Credenciales incorrectas');
        if (res.fieldErrors) {
          setFieldErrors(res.fieldErrors);
        }
      }
    } catch (err) {
      setError('Ocurrió un error inesperado al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  const autofill = (role: 'admin' | 'vendedor') => {
    if (role === 'admin') {
      setEmail('admin@vidanatural.es');
      setPassword('admin123');
    } else {
      setEmail('mateo@vidanatural.es');
      setPassword('vendedor123');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 relative flex items-center justify-center p-4 overflow-hidden selection:bg-emerald-500/20">
      {/* Visual background lights (Valencia Map style grid) */}
      <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#022c22_1px,transparent_1px),linear-gradient(to_bottom,#022c22_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>
      
      {/* Dynamic Glowing blur orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[100px] animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber-500/5 rounded-full blur-[120px] animate-pulse [animation-delay:2s]"></div>

      {/* Main Glassmorphism container */}
      <div className="w-full max-w-md relative z-10">
        <div className="glass-card rounded-2xl p-8 glow-emerald relative overflow-hidden">
          {/* Top subtle emerald bar */}
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-amber-500"></div>

          {/* Logo Section */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-14 h-14 rounded-full bg-emerald-950/60 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-3 shadow-lg shadow-emerald-900/10">
              <Leaf className="w-7 h-7 fill-emerald-400/20" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-1.5 font-heading">
              Vida <span className="text-emerald-400">Natural</span>
            </h1>
            <p className="text-slate-400 text-xs tracking-wider uppercase mt-1 flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 text-emerald-500" /> Logística y Ventas • Valencia
            </p>
          </div>

          {/* Main Error */}
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-950/40 border border-red-500/30 text-red-300 text-sm flex items-start gap-2.5 animate-shake">
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            {/* Email Field */}
            <div className="space-y-1.5">
              <label htmlFor="email" className="text-xs font-semibold text-slate-300 tracking-wide">
                Correo Electrónico
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="email"
                  type="email"
                  required
                  placeholder="ejemplo@vidanatural.es"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-900/80 border border-slate-800 focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/20 outline-none text-white text-sm transition-all placeholder:text-slate-600"
                />
              </div>
              {fieldErrors.email && (
                <span className="text-xs text-red-400 block pl-1">{fieldErrors.email[0]}</span>
              )}
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <label htmlFor="password" className="text-xs font-semibold text-slate-300 tracking-wide">
                Contraseña
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <KeyRound className="w-4 h-4" />
                </div>
                <input
                  id="password"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-900/80 border border-slate-800 focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/20 outline-none text-white text-sm transition-all placeholder:text-slate-600"
                />
              </div>
              {fieldErrors.password && (
                <span className="text-xs text-red-400 block pl-1">{fieldErrors.password[0]}</span>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 text-white font-semibold text-sm hover:from-emerald-400 hover:to-emerald-500 active:scale-[0.98] transition-all shadow-md shadow-emerald-500/10 flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-emerald-500/20 disabled:opacity-50 disabled:pointer-events-none"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                'Iniciar Sesión'
              )}
            </button>
          </form>

          {/* Quick Demo Shortcuts (Premium UX) */}
          <div className="mt-8 pt-6 border-t border-slate-900">
            <p className="text-slate-500 text-center text-xs font-medium tracking-wide uppercase mb-4">
              Accesos Rápidos de Prueba
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => autofill('admin')}
                className="py-2.5 px-3 rounded-xl bg-slate-900/40 border border-slate-800/80 hover:border-emerald-500/20 hover:bg-slate-900 text-slate-300 text-xs font-semibold text-center transition-all hover:text-emerald-400"
              >
                💼 Administrador
              </button>
              <button
                type="button"
                onClick={() => autofill('vendedor')}
                className="py-2.5 px-3 rounded-xl bg-slate-900/40 border border-slate-800/80 hover:border-emerald-500/20 hover:bg-slate-900 text-slate-300 text-xs font-semibold text-center transition-all hover:text-emerald-400"
              >
                🚚 Vendedor
              </button>
            </div>
          </div>
        </div>
        
        {/* Footer */}
        <p className="text-center text-slate-600 text-[11px] mt-6 tracking-wide uppercase">
          Vida Natural S.L. • Valencia, España • © 2026
        </p>
      </div>
    </div>
  );
}
