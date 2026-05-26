'use server';

import { db } from '../db/client';
import { OrderSchema } from '../db/schema';
import { Order, OrderItem } from '@/types';

export async function getOrders(filters?: { status?: string; date?: string; store_id?: string; user_id?: string }) {
  let orders = db.orders.findMany();
  const stores = db.stores.findMany();
  const users = db.users.findMany();

  if (filters) {
    if (filters.status) orders = orders.filter(o => o.status === filters.status);
    if (filters.date) orders = orders.filter(o => o.order_date === filters.date);
    if (filters.store_id) orders = orders.filter(o => o.store_id === filters.store_id);
    if (filters.user_id) orders = orders.filter(o => o.user_id === filters.user_id);
  }

  // Enrich orders with Store and User details
  return orders.map(order => {
    const store = stores.find(s => s.id === order.store_id);
    const user = users.find(u => u.id === order.user_id);
    return {
      ...order,
      store_name: store ? store.name : 'Tienda Eliminada',
      store_zone: store ? store.zone : 'Sin Zona',
      store_address: store ? store.address : '',
      driver_name: user ? user.name : 'Sin Asignar',
    };
  }).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export async function getOrderById(id: string) {
  const order = db.orders.findFirst({ id });
  if (!order) return null;

  const stores = db.stores.findMany();
  const users = db.users.findMany();
  const items = db.orderItems.findMany({ order_id: id });
  const products = db.products.findMany();

  const store = stores.find(s => s.id === order.store_id);
  const user = users.find(u => u.id === order.user_id);

  const enrichedItems = items.map(item => {
    const prod = products.find(p => p.id === item.product_id);
    return {
      ...item,
      product_name: prod ? prod.name : 'Producto Eliminado',
      product_unit: prod ? prod.unit : 'unidad',
    };
  });

  return {
    ...order,
    store,
    driver: user ? { id: user.id, name: user.name, phone: user.phone } : null,
    items: enrichedItems,
  };
}

export async function createOrder(formData: any) {
  const result = OrderSchema.safeParse(formData);
  
  if (!result.success) {
    return {
      success: false,
      error: 'Formulario de pedido incorrecto',
      fieldErrors: result.error.flatten().fieldErrors,
    };
  }

  const { items, ...orderData } = result.data;
  
  try {
    // Calculate total price based on products catalogue to prevent fraud
    const products = db.products.findMany();
    let totalAmount = 0;

    const validatedItems = items.map(item => {
      const prod = products.find(p => p.id === item.product_id);
      if (!prod) throw new Error(`El producto con ID ${item.product_id} no existe.`);
      
      const price = prod.price;
      const subtotal = price * item.quantity;
      totalAmount += subtotal;

      return {
        ...item,
        unit_price: price,
      };
    });

    // Create main Order
    const newOrder = db.orders.create({
      ...orderData,
      total_amount: Math.round(totalAmount * 100) / 100, // round to 2 decimals
    });

    // Create Order Items
    validatedItems.forEach(item => {
      db.orderItems.create({
        order_id: newOrder.id,
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        delivered_qty: item.delivered_qty || 0,
        notes: item.notes || '',
      });
    });

    return { success: true, order: newOrder };
  } catch (err: any) {
    return { success: false, error: err.message || 'Error al guardar el pedido' };
  }
}

export async function updateOrder(id: string, formData: any) {
  const schema = OrderSchema.partial();
  const result = schema.safeParse(formData);

  if (!result.success) {
    return {
      success: false,
      error: 'Datos de pedido incorrectos',
      fieldErrors: result.error.flatten().fieldErrors,
    };
  }

  try {
    const updated = db.orders.update(id, result.data);
    return { success: true, order: updated };
  } catch (err: any) {
    return { success: false, error: err.message || 'Error al actualizar el pedido' };
  }
}

export async function deleteOrder(id: string) {
  try {
    const deleted = db.orders.delete(id);
    return { success: true, order: deleted };
  } catch (err: any) {
    return { success: false, error: err.message || 'Error al eliminar el pedido' };
  }
}
