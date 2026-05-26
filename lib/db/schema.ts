import { z } from 'zod';

export const LoginSchema = z.object({
  email: z.string().email({ message: 'Email no válido' }),
  password: z.string().min(4, { message: 'La contraseña debe tener al menos 4 caracteres' }),
});

export const StoreSchema = z.object({
  name: z.string().min(2, { message: 'El nombre debe tener al menos 2 caracteres' }),
  contact_name: z.string().optional(),
  email: z.string().email({ message: 'Email no válido' }).optional().or(z.literal('')),
  phone: z.string().min(9, { message: 'El teléfono debe tener al menos 9 dígitos' }),
  address: z.string().min(5, { message: 'La dirección debe tener al menos 5 caracteres' }),
  zone: z.string().min(1, { message: 'Selecciona una zona válida' }),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  notes: z.string().optional(),
  preferred_products: z.string().optional(),
});

export const ProductSchema = z.object({
  name: z.string().min(2, { message: 'El nombre debe tener al menos 2 caracteres' }),
  category: z.string().min(1, { message: 'Selecciona una categoría' }),
  description: z.string().optional(),
  price: z.number().positive({ message: 'El precio debe ser mayor a 0' }),
  unit: z.string().min(1, { message: 'Especifica la unidad (kg, litro, etc.)' }),
  stock_alert: z.number().nonnegative({ message: 'El stock de alerta no puede ser negativo' }),
  is_active: z.boolean().default(true),
});

export const OrderItemSchema = z.object({
  product_id: z.string().uuid({ message: 'Producto no válido' }),
  quantity: z.number().positive({ message: 'La cantidad debe ser mayor a 0' }),
  unit_price: z.number().nonnegative(),
  delivered_qty: z.number().nonnegative().default(0),
  notes: z.string().optional(),
});

export const OrderSchema = z.object({
  store_id: z.string().uuid({ message: 'Selecciona una tienda válida' }),
  user_id: z.string().uuid({ message: 'Selecciona un repartidor válido' }),
  order_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'Fecha no válida (AAAA-MM-DD)' }),
  delivery_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'Fecha no válida (AAAA-MM-DD)' }),
  status: z.enum(['pendiente', 'en_ruta', 'entregado', 'parcial', 'cancelado']).default('pendiente'),
  notes: z.string().optional(),
  source: z.enum(['manual', 'whatsapp', 'telefono', 'web']).default('manual'),
  items: z.array(OrderItemSchema).min(1, { message: 'El pedido debe contener al menos un producto' }),
});

export const RouteSchema = z.object({
  user_id: z.string().uuid({ message: 'Asigna un vendedor/conductor' }),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'Fecha no válida (AAAA-MM-DD)' }),
  zone: z.string().min(1, { message: 'Selecciona una zona de Valencia' }),
  status: z.enum(['activa', 'en_progreso', 'completada']).default('activa'),
  notes: z.string().optional(),
  order_ids: z.array(z.string().uuid()).min(1, { message: 'Selecciona al menos un pedido para la ruta' }),
});

export const StopUpdateSchema = z.object({
  status: z.enum(['pendiente', 'visitado', 'no_visitado']),
  delivered_items: z.array(z.object({
    item_id: z.string().uuid(),
    delivered_qty: z.number().nonnegative(),
  })).optional(),
  reason: z.string().optional(), // For failed visits
});

export const VanInventorySchema = z.object({
  product_id: z.string().uuid(),
  quantity: z.number().nonnegative(),
});
export const VanInventoryLoadSchema = z.object({
  user_id: z.string().uuid(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  items: z.array(VanInventorySchema),
});
