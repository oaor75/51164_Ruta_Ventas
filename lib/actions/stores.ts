'use server';

import { db } from '../db/client';
import { StoreSchema } from '../db/schema';

export async function getStores() {
  return db.stores.findMany();
}

export async function getStoreById(id: string) {
  return db.stores.findFirst({ id });
}

export async function createStore(formData: any) {
  const result = StoreSchema.safeParse(formData);
  
  if (!result.success) {
    return {
      success: false,
      error: 'Formulario incorrecto',
      fieldErrors: result.error.flatten().fieldErrors,
    };
  }

  try {
    const newStore = db.stores.create(result.data);
    return { success: true, store: newStore };
  } catch (err: any) {
    return { success: false, error: err.message || 'Error al guardar la tienda' };
  }
}

export async function updateStore(id: string, formData: any) {
  const schema = StoreSchema.partial();
  const result = schema.safeParse(formData);
  
  if (!result.success) {
    return {
      success: false,
      error: 'Formulario incorrecto',
      fieldErrors: result.error.flatten().fieldErrors,
    };
  }

  try {
    const updated = db.stores.update(id, result.data);
    return { success: true, store: updated };
  } catch (err: any) {
    return { success: false, error: err.message || 'Error al actualizar la tienda' };
  }
}

export async function deleteStore(id: string) {
  try {
    const deleted = db.stores.delete(id);
    return { success: true, store: deleted };
  } catch (err: any) {
    return { success: false, error: err.message || 'Error al eliminar la tienda' };
  }
}

// Store History & Smart product recommendations
export async function getStoreHistory(storeId: string) {
  const allOrders = db.orders.findMany({ store_id: storeId });
  const allItems = db.orderItems.findMany();
  const allProducts = db.products.findMany();

  // Map order history
  const history = allOrders.map(order => {
    const items = allItems.filter(item => item.order_id === order.id);
    const enrichedItems = items.map(item => {
      const prod = allProducts.find(p => p.id === item.product_id);
      return {
        ...item,
        product_name: prod ? prod.name : 'Producto Eliminado',
        product_category: prod ? prod.category : 'Otros',
        product_unit: prod ? prod.unit : 'unidad',
      };
    });

    return {
      ...order,
      items: enrichedItems,
    };
  }).sort((a, b) => new Date(b.order_date).getTime() - new Date(a.order_date).getTime());

  // Smart suggestions: calculate product frequencies
  const productFrequency: { [prodId: string]: number } = {};
  history.forEach(order => {
    order.items.forEach(item => {
      productFrequency[item.product_id] = (productFrequency[item.product_id] || 0) + item.quantity;
    });
  });

  const recommendedProducts = Object.entries(productFrequency)
    .sort((a, b) => b[1] - a[1]) // highest frequency first
    .slice(0, 3) // top 3 products
    .map(([prodId]) => {
      return allProducts.find(p => p.id === prodId);
    })
    .filter(Boolean);

  return {
    history,
    recommendations: recommendedProducts,
  };
}
export async function getDrivers() {
  return db.users.findMany({ role: 'vendedor' }).map(u => ({
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone
  }));
}
