'use client';

import { useState, useEffect } from 'react';
import { Truck, Store, MapPin, Compass, Play, RotateCcw, CheckCircle, Clock } from 'lucide-react';

interface MapStop {
  id: string;
  name: string;
  zone: string;
  lat: number;  // normalized coordinates for our SVG box (0 to 100)
  lng: number;
  status: 'pendiente' | 'visitado' | 'no_visitado';
  order: number;
}

interface ValenciaMapSimulatorProps {
  stops: MapStop[];
  activeRouteName?: string;
  driverName?: string;
}

// Valencia Neighborhoods boundary markers for visual representation
const DISTRICTS = [
  { name: 'Centro', cx: 48, cy: 50, r: 8, color: 'fill-emerald-500/10 stroke-emerald-500/20' },
  { name: 'El Carmen', cx: 42, cy: 40, r: 7, color: 'fill-teal-500/10 stroke-teal-500/20' },
  { name: 'Ruzafa', cx: 50, cy: 68, r: 9, color: 'fill-amber-500/10 stroke-amber-500/20' },
  { name: 'Benimaclet', cx: 62, cy: 25, r: 8, color: 'fill-indigo-500/10 stroke-indigo-500/20' },
  { name: 'Campanar', cx: 22, cy: 38, r: 9, color: 'fill-purple-500/10 stroke-purple-500/20' },
  { name: 'Patraix', cx: 24, cy: 70, r: 8, color: 'fill-sky-500/10 stroke-sky-500/20' },
  { name: 'Algirós', cx: 78, cy: 42, r: 7, color: 'fill-lime-500/10 stroke-lime-500/20' },
  { name: 'Malvarrosa', cx: 90, cy: 35, r: 9, color: 'fill-blue-500/10 stroke-blue-500/20' },
];

export default function ValenciaMapSimulator({ stops, activeRouteName = 'Ruta del Día', driverName = 'Mateo Torres' }: ValenciaMapSimulatorProps) {
  // If no stops, fallback to default seed stops mapped to coordinate grid
  const defaultStops: MapStop[] = [
    { id: '1', name: 'Biosofía Ruzafa', zone: 'Ruzafa', lat: 50, lng: 64, status: 'pendiente', order: 1 },
    { id: '2', name: 'Ecovida El Carmen', zone: 'El Carmen', lat: 42, lng: 42, status: 'pendiente', order: 2 },
    { id: '3', name: 'La Finestra Naturista', zone: 'Centro', lat: 48, lng: 48, status: 'pendiente', order: 3 },
  ];

  const activeStops = stops.length > 0 ? stops : defaultStops;

  // Animation states
  const [currentPosition, setCurrentPosition] = useState({ x: 10, y: 10 }); // start position at base (Vida Natural warehouse coordinates)
  const [currentStopIndex, setCurrentStopIndex] = useState(-1); // -1 is warehouse
  const [isPlaying, setIsPlaying] = useState(false);
  const [completedStops, setCompletedStops] = useState<string[]>([]);
  const [logMessages, setLogMessages] = useState<string[]>(['Furgoneta lista en central de Vida Natural (Valencia).']);

  // Base/Warehouse coordinates
  const warehouse = { x: 10, y: 10, name: 'Almacén Vida Natural' };

  // Set initial position
  useEffect(() => {
    setCurrentPosition(warehouse);
    setCompletedStops([]);
    setCurrentStopIndex(-1);
    setIsPlaying(false);
    setLogMessages(['Furgoneta lista en central de Vida Natural (Valencia).']);
  }, [stops]);

  // Animation cycle
  useEffect(() => {
    if (!isPlaying) return;

    let timer: NodeJS.Timeout;
    
    const animateStep = () => {
      const nextIndex = currentStopIndex + 1;

      if (nextIndex < activeStops.length) {
        const nextStop = activeStops[nextIndex];
        
        // Move truck to next stop (represented by coordinates lat/lng mapped to SVG scale)
        // SVG X maps to longitude, Y maps to latitude
        const targetX = nextStop.lng;
        const targetY = nextStop.lat;

        setLogMessages(prev => [
          ...prev, 
          `En ruta hacia parada #${nextStop.order}: ${nextStop.name} (${nextStop.zone})...`
        ]);

        // Simple smooth animation step
        timer = setTimeout(() => {
          setCurrentPosition({ x: targetX, y: targetY });
          setCurrentStopIndex(nextIndex);
          setCompletedStops(prev => [...prev, nextStop.id]);
          
          setLogMessages(prev => [
            ...prev,
            `✅ Entrega realizada con éxito en ${nextStop.name} (100% de productos).`
          ]);
        }, 2500); // travel speed

      } else {
        // Return to warehouse
        setLogMessages(prev => [...prev, 'Ruta completada. Retornando al Almacén Vida Natural...']);
        
        timer = setTimeout(() => {
          setCurrentPosition(warehouse);
          setCurrentStopIndex(-1);
          setCompletedStops([]);
          setIsPlaying(false);
          setLogMessages(prev => [...prev, '🏁 Furgoneta de vuelta en almacén. Carga e inventario conciliados.']);
        }, 2500);
      }
    };

    animateStep();

    return () => clearTimeout(timer);
  }, [isPlaying, currentStopIndex]);

  const handleStartSimulation = () => {
    setCompletedStops([]);
    setCurrentStopIndex(-1);
    setCurrentPosition(warehouse);
    setIsPlaying(true);
    setLogMessages(['🚀 Iniciando simulación de despacho...', 'Saliendo de Central de Valencia.']);
  };

  const handleResetSimulation = () => {
    setIsPlaying(false);
    setCurrentStopIndex(-1);
    setCompletedStops([]);
    setCurrentPosition(warehouse);
    setLogMessages(['Furgoneta reiniciada en central.']);
  };

  return (
    <div className="glass-card rounded-2xl p-6 flex flex-col xl:flex-row gap-6 border border-slate-900 shadow-xl overflow-hidden relative group">
      {/* 1. MAP PANEL (SVG) */}
      <div className="flex-1 flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Compass className="w-5 h-5 text-emerald-400 animate-spin-slow" />
              Valencia Live Route Tracker
            </h3>
            <p className="text-slate-400 text-xs mt-0.5">
              Simulador interactivo de rutas de reparto para <span className="text-emerald-400">{driverName}</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleStartSimulation}
              disabled={isPlaying}
              className="py-1.5 px-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1 active:scale-95 transition-all disabled:opacity-50 disabled:pointer-events-none"
            >
              <Play className="w-3.5 h-3.5 fill-slate-950" /> Simular
            </button>
            <button
              onClick={handleResetSimulation}
              className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-white active:scale-95 transition-all"
              title="Reiniciar"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* The Map Screen (styled grid canvas) */}
        <div className="aspect-[4/3] w-full rounded-xl bg-slate-950 border border-slate-900 relative overflow-hidden flex items-center justify-center glow-emerald">
          {/* Wave line to the Mediterranean sea */}
          <div className="absolute right-0 top-0 bottom-0 w-8 bg-blue-950/20 border-l border-blue-900/10 flex items-center justify-center select-none">
            <span className="text-[10px] uppercase font-bold text-blue-800/40 tracking-widest vertical-text -rotate-90">
              Mar Mediterráneo
            </span>
          </div>

          <svg viewBox="0 0 100 100" className="w-full h-full p-4 relative z-10">
            {/* Districts circles */}
            {DISTRICTS.map((dist, idx) => (
              <g key={idx}>
                <circle
                  cx={dist.cx}
                  cy={dist.cy}
                  r={dist.r}
                  className={`${dist.color} stroke-[0.35] transition-all`}
                />
                <text
                  x={dist.cx}
                  y={dist.cy + 1}
                  className="text-[2.2px] fill-slate-600 font-bold text-center tracking-wider pointer-events-none select-none uppercase font-sans text-anchor-middle"
                  textAnchor="middle"
                >
                  {dist.name}
                </text>
              </g>
            ))}

            {/* Connecting lines for routes */}
            {activeStops.map((stop, index) => {
              const prevX = index === 0 ? warehouse.x : activeStops[index - 1].lng;
              const prevY = index === 0 ? warehouse.y : activeStops[index - 1].lat;
              const isCompleted = completedStops.includes(stop.id);

              return (
                <line
                  key={index}
                  x1={prevX}
                  y1={prevY}
                  x2={stop.lng}
                  y2={stop.lat}
                  className={`transition-all duration-1000 ${
                    isCompleted 
                      ? 'stroke-emerald-500/60 stroke-[0.6] stroke-dasharray-none' 
                      : 'stroke-slate-800 stroke-[0.4] stroke-dasharray-[1,1]'
                  }`}
                  strokeDasharray={isCompleted ? undefined : "1 1"}
                />
              );
            })}

            {/* Warehouse node */}
            <g>
              <circle
                cx={warehouse.x}
                cy={warehouse.y}
                r="3"
                className="fill-emerald-950 stroke-emerald-400 stroke-[0.8] animate-pulse"
              />
              <circle
                cx={warehouse.x}
                cy={warehouse.y}
                r="1.2"
                className="fill-emerald-400"
              />
              <text
                x={warehouse.x + 4.5}
                y={warehouse.y + 1}
                className="text-[2.6px] fill-emerald-400 font-bold font-heading pointer-events-none select-none uppercase"
              >
                CENTRAL (ALMACÉN)
              </text>
            </g>

            {/* Stores nodes */}
            {activeStops.map((stop) => {
              const isCompleted = completedStops.includes(stop.id);
              const isTarget = activeStops[currentStopIndex + 1]?.id === stop.id;

              return (
                <g key={stop.id}>
                  <circle
                    cx={stop.lng}
                    cy={stop.lat}
                    r={isTarget ? "2.5" : "2"}
                    className={`transition-all duration-300 ${
                      isCompleted 
                        ? 'fill-emerald-950 stroke-emerald-500 stroke-[0.6]' 
                        : isTarget 
                          ? 'fill-amber-950 stroke-amber-500 stroke-[0.8] animate-ping'
                          : 'fill-slate-900 stroke-slate-700 stroke-[0.5]'
                    }`}
                  />
                  {isTarget && (
                    <circle
                      cx={stop.lng}
                      cy={stop.lat}
                      r="2"
                      className="fill-amber-950 stroke-amber-500 stroke-[0.6]"
                    />
                  )}
                  <circle
                    cx={stop.lng}
                    cy={stop.lat}
                    r="0.8"
                    className={isCompleted ? 'fill-emerald-400' : isTarget ? 'fill-amber-400' : 'fill-slate-400'}
                  />
                  {/* Stop order label overlay */}
                  <text
                    x={stop.lng}
                    y={stop.lat - 3.5}
                    className="text-[2.2px] fill-slate-300 font-bold font-heading select-none text-anchor-middle"
                    textAnchor="middle"
                  >
                    #{stop.order} {stop.name.split(' ')[0]}
                  </text>
                </g>
              );
            })}

            {/* Animated Delivery Truck node */}
            <g className="transition-all duration-1000 ease-in-out" style={{ transform: `translate(0, 0)` }}>
              <circle
                cx={currentPosition.x}
                cy={currentPosition.y}
                r="3.5"
                className="fill-emerald-500/20 stroke-emerald-400 stroke-[0.25]"
              />
              <g transform={`translate(${currentPosition.x - 2}, ${currentPosition.y - 2}) scale(0.25)`}>
                {/* Custom SVG inside the scale */}
                <path
                  d="M17 8h-3V6c0-1.1-.9-2-2-2H3c-1.1 0-2 .9-2 2v9c0 1.1.9 2 2 2h1c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h1c1.1 0 2-.9 2-2v-4l-3-3zm-10 9c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm11 0c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm2-3h-2V9.5h1.5l1.5 1.5V14z"
                  className="fill-emerald-400 stroke-slate-950 stroke-[0.5]"
                />
              </g>
            </g>
          </svg>
        </div>
      </div>

      {/* 2. ACTIVITY LOG & TELEMETRY */}
      <div className="w-full xl:w-72 flex flex-col border-t xl:border-t-0 xl:border-l border-slate-900 pt-6 xl:pt-0 xl:pl-6 shrink-0 justify-between">
        <div>
          <h4 className="text-xs font-bold text-slate-300 tracking-wider uppercase mb-3 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-emerald-500" />
            Consola de Telemática
          </h4>
          
          {/* Enriched stats */}
          <div className="grid grid-cols-2 gap-2.5 mb-4">
            <div className="p-2 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-[10px] text-slate-500 block uppercase font-bold">Estado</span>
              <span className="text-xs font-bold flex items-center gap-1 text-emerald-400 mt-0.5">
                <span className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-amber-500 animate-ping' : 'bg-emerald-400'} inline-block`}></span>
                {isPlaying ? 'En Tránsito' : 'Parado'}
              </span>
            </div>
            <div className="p-2 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-[10px] text-slate-500 block uppercase font-bold">Progreso</span>
              <span className="text-xs font-bold text-white block mt-0.5">
                {completedStops.length} de {activeStops.length} Paradas
              </span>
            </div>
          </div>

          {/* Scrolling log console */}
          <div className="h-56 xl:h-64 rounded-xl bg-slate-950 border border-slate-900/60 p-3.5 font-mono text-[10px] overflow-y-auto custom-scrollbar flex flex-col gap-2">
            {logMessages.map((msg, i) => (
              <div 
                key={i} 
                className={`py-1 border-b border-slate-900/20 leading-relaxed ${
                  msg.startsWith('✅') 
                    ? 'text-emerald-400 font-bold' 
                    : msg.startsWith('🏁')
                      ? 'text-cyan-400 font-bold'
                      : msg.startsWith('🚀')
                        ? 'text-amber-400 font-bold'
                        : 'text-slate-500'
                }`}
              >
                {msg}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-900/50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-950/60 flex items-center justify-center text-emerald-400 border border-emerald-500/20">
              <Truck className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] text-slate-500 block uppercase font-semibold">Repartidor Activo</span>
              <span className="text-xs font-bold text-slate-200">{driverName}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
