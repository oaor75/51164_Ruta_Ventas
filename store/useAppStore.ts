import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'vendedor';
  phone?: string;
}

interface AppState {
  user: AuthUser | null;
  activeRouteId: string | null;
  offlineQueue: { stopId: string; data: any }[];
  
  // Actions
  login: (user: AuthUser) => void;
  logout: () => void;
  setActiveRoute: (routeId: string | null) => void;
  
  // Offline sync actions
  addOfflineDelivery: (stopId: string, data: any) => void;
  clearOfflineQueue: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      user: null,
      activeRouteId: null,
      offlineQueue: [],

      login: (user) => set({ user }),
      logout: () => set({ user: null, activeRouteId: null, offlineQueue: [] }),
      setActiveRoute: (activeRouteId) => set({ activeRouteId }),

      addOfflineDelivery: (stopId, data) => set((state) => ({
        offlineQueue: [...state.offlineQueue.filter(item => item.stopId !== stopId), { stopId, data }]
      })),
      clearOfflineQueue: () => set({ offlineQueue: [] }),
    }),
    {
      name: 'vida-natural-store', // name of the item in localStorage
    }
  )
);
