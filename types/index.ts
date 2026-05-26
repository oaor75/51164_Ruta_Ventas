export type UserRole = 'admin' | 'vendedor';

export interface User {
  id: string;
  email: string;
  password_hash: string;
  name: string;
  role: UserRole;
  phone?: string;
  created_at: string;
}

export interface Store {
  id: string;
  name: string;
  contact_name?: string;
  email?: string;
  phone: string;
  address: string;
  zone: string;
  latitude?: number;
  longitude?: number;
  notes?: string;
  preferred_products?: string; // Comma separated product suggestions
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  description?: string;
  price: number; // in Euros €
  unit: string;  // e.g. 'kg', 'unidad', 'caja', 'litro'
  stock_alert: number; // minimum quantity to alert
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type OrderStatus = 'pendiente' | 'en_ruta' | 'entregado' | 'parcial' | 'cancelado';
export type OrderSource = 'manual' | 'whatsapp' | 'telefono' | 'web';

export interface Order {
  id: string;
  store_id: string;
  user_id: string; // assigned seller/driver
  order_date: string; // YYYY-MM-DD
  delivery_date: string; // YYYY-MM-DD
  status: OrderStatus;
  total_amount: number;
  notes?: string;
  source: OrderSource;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  delivered_qty: number; // for partial delivery tracking
  notes?: string;
  created_at: string;
}

export type RouteStatus = 'activa' | 'en_progreso' | 'completada';

export interface Route {
  id: string;
  user_id: string; // driver assigned
  date: string; // YYYY-MM-DD
  zone: string; // zone in Valencia
  status: RouteStatus;
  start_time?: string; // ISO String
  end_time?: string; // ISO String
  notes?: string;
  created_at: string;
}

export type StopStatus = 'pendiente' | 'visitado' | 'no_visitado';

export interface RouteStop {
  id: string;
  route_id: string;
  store_id: string;
  order_id: string;
  stop_order: number; // order of visit
  status: StopStatus;
  arrival_time?: string; // ISO String
  departure_time?: string; // ISO String
  notes?: string;
  created_at: string;
}

export interface VanInventory {
  id: string;
  user_id: string; // driver
  product_id: string;
  quantity: number;
  date: string; // YYYY-MM-DD
  updated_at: string;
}
