import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export default function Home() {
  const sessionCookie = cookies().get('session_user');
  
  if (!sessionCookie) {
    redirect('/login');
  }

  try {
    const user = JSON.parse(sessionCookie.value);
    if (user.role === 'admin') {
      redirect('/dashboard');
    } else {
      redirect('/mi-ruta');
    }
  } catch (e) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white font-sans">
      <div className="relative flex items-center justify-center">
        {/* Elegant pulsing mint glow */}
        <div className="absolute w-24 h-24 rounded-full bg-emerald-500/20 blur-xl animate-pulse"></div>
        <div className="border-4 border-emerald-500/30 border-t-emerald-400 rounded-full w-12 h-12 animate-spin relative"></div>
      </div>
      <h1 className="mt-6 text-emerald-400 font-medium tracking-wider text-sm animate-pulse">
        CARGANDO VIDA NATURAL...
      </h1>
    </div>
  );
}
