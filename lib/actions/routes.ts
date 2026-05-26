'use server';

import { db } from '../db/client';
import { RouteSchema, StopUpdateSchema, VanInventoryLoadSchema } from '../db/schema';
import { Route, RouteStop, OrderItem } from '@/types';

// Fetch all routes with status and progress percentage
export async function getRoutes(filters?: { user_id?: string; date?: string }) {
  let routes = db.routes.findMany();
  const users = db.users.findMany();
  const stops = db.routeStops.findMany();

  if (filters) {
    if (filters.user_id) routes = routes.filter(r => r.user_id === filters.user_id);
    if (filters.date) routes = routes.filter(r => r.date === filters.date);
  }

  return routes.map(route => {
    const user = users.find(u => u.id === route.user_id);
    const routeStops = stops.filter(s => s.route_id === route.id);
    
    const totalStops = routeStops.length;
    const visitedStops = routeStops.filter(s => s.status !== 'pendiente').length;
    
    return {
      ...route,
      driver_name: user ? user.name : 'Vendedor Eliminado',
      driver_phone: user ? user.phone : '',
      progress: {
        total: totalStops,
        visited: visitedStops,
        percentage: totalStops > 0 ? Math.round((visitedStops / totalStops) * 100) : 0,
      }
    };
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

// Fetch single route with stops fully enriched
export async function getRouteById(id: string) {
  const route = db.routes.findFirst({ id });
  if (!route) return null;

  const user = db.users.findFirst({ id: route.user_id });
  const stops = db.routeStops.findMany({ route_id: id });
  const stores = db.stores.findMany();
  const orders = db.orders.findMany();
  const allItems = db.orderItems.findMany();
  const products = db.products.findMany();

  const enrichedStops = stops.map(stop => {
    const store = stores.find(s => s.id === stop.store_id);
    const order = orders.find(o => o.id === stop.order_id);
    
    let enrichedOrder = null;
    if (order) {
      const items = allItems.filter(item => item.order_id === order.id);
      const enrichedItems = items.map(item => {
        const prod = products.find(p => p.id === item.product_id);
        return {
          ...item,
          product_name: prod ? prod.name : 'Producto Eliminado',
          product_unit: prod ? prod.unit : 'unidad',
        };
      });
      enrichedOrder = {
        ...order,
        items: enrichedItems,
      };
    }

    return {
      ...stop,
      store,
      order: enrichedOrder,
    };
  }).sort((a, b) => a.stop_order - b.stop_order);

  const visitedCount = enrichedStops.filter(s => s.status !== 'pendiente').length;

  return {
    ...route,
    driver: user ? { id: user.id, name: user.name, phone: user.phone } : null,
    stops: enrichedStops,
    progress: {
      total: enrichedStops.length,
      visited: visitedCount,
      percentage: enrichedStops.length > 0 ? Math.round((visitedCount / enrichedStops.length) * 100) : 0,
    }
  };
}

// Create Route and sequence stops automatically by geocoordinates (v1.0 simple optimization)
export async function createRoute(formData: any) {
  const result = RouteSchema.safeParse(formData);

  if (!result.success) {
    return {
      success: false,
      error: 'Datos de la ruta incorrectos',
      fieldErrors: result.error.flatten().fieldErrors,
    };
  }

  const { order_ids, ...routeData } = result.data;

  try {
    // 1. Create main Route record
    const newRoute = db.routes.create({
      ...routeData,
      status: 'activa',
    });

    // 2. Fetch stores of orders to sequence them by proximity (El Centro first, then outer areas, etc.)
    const orders = db.orders.findMany();
    const stores = db.stores.findMany();

    const stopsWithCoords = order_ids.map((orderId, idx) => {
      const order = orders.find(o => o.id === orderId);
      if (!order) throw new Error(`El pedido ${orderId} no existe`);
      
      const store = stores.find(s => s.id === order.store_id);
      return {
        orderId,
        storeId: order.store_id,
        lat: store?.latitude || 39.46975, // Default Valencia center coords
        lng: store?.longitude || -0.37739,
      };
    });

    // Simple geographical sorting: distance from Valencia City Center (39.46975, -0.37739)
    // In v2.0, this uses Google Maps Distance Matrix API
    const centerLat = 39.46975;
    const centerLng = -0.37739;
    
    stopsWithCoords.sort((a, b) => {
      const distA = Math.pow(a.lat - centerLat, 2) + Math.pow(a.lng - centerLng, 2);
      const distB = Math.pow(b.lat - centerLat, 2) + Math.pow(b.lng - centerLng, 2);
      return distA - distB;
    });

    // 3. Create Route Stops based on sorted order
    stopsWithCoords.forEach((stop, index) => {
      db.routeStops.create({
        route_id: newRoute.id,
        store_id: stop.storeId,
        order_id: stop.orderId,
        stop_order: index + 1,
        status: 'pendiente',
      });

      // Also set the order's status to 'en_ruta' and assign user_id
      db.orders.update(stop.orderId, {
        status: 'en_ruta',
        user_id: newRoute.user_id,
      });
    });

    return { success: true, route: newRoute };
  } catch (err: any) {
    return { success: false, error: err.message || 'Error al guardar la ruta' };
  }
}

// Start Route
export async function startRoute(id: string) {
  try {
    const route = db.routes.update(id, {
      status: 'en_progreso',
      start_time: new Date().toISOString(),
    });
    return { success: true, route };
  } catch (err: any) {
    return { success: false, error: err.message || 'Error al iniciar ruta' };
  }
}

// Complete Route
export async function completeRoute(id: string, notes?: string) {
  try {
    const route = db.routes.update(id, {
      status: 'completada',
      end_time: new Date().toISOString(),
      notes,
    });
    return { success: true, route };
  } catch (err: any) {
    return { success: false, error: err.message || 'Error al finalizar la ruta' };
  }
}

// UPDATE STOP STATUS & SUBTRACT VAN INVENTORY (CORE LOGIC)
export async function updateStopStatus(stopId: string, formData: any) {
  const result = StopUpdateSchema.safeParse(formData);

  if (!result.success) {
    return {
      success: false,
      error: 'Parámetros incorrectos para actualizar la parada',
      fieldErrors: result.error.flatten().fieldErrors,
    };
  }

  const { status, delivered_items, reason } = result.data;

  try {
    const stop = db.routeStops.findFirst({ id: stopId });
    if (!stop) throw new Error('Parada no encontrada');

    const route = db.routes.findFirst({ id: stop.route_id });
    if (!route) throw new Error('Ruta asociada no encontrada');

    const order = db.orders.findFirst({ id: stop.order_id });
    if (!order) throw new Error('Pedido asociado no encontrado');

    const orderItems = db.orderItems.findMany({ order_id: stop.order_id });
    const vanInventory = db.vanInventory.findMany({ user_id: route.user_id, date: route.date });

    let finalOrderStatus: 'entregado' | 'parcial' | 'pendiente' | 'cancelado' = 'pendiente';
    const timeNow = new Date().toISOString();

    if (status === 'visitado') {
      // VISIT SUCCESSFUL (ENTREGADO O PARCIAL)
      if (delivered_items && delivered_items.length > 0) {
        // PARTIAL DELIVERY
        finalOrderStatus = 'parcial';

        delivered_items.forEach(delivery => {
          const item = orderItems.find(i => i.id === delivery.item_id);
          if (!item) return;

          // Update delivered qty in Order Items
          db.orderItems.update(delivery.item_id, {
            delivered_qty: delivery.delivered_qty,
          });

          // Subtract stock from Van Inventory
          const vanItem = vanInventory.find(v => v.product_id === item.product_id);
          if (vanItem) {
            const newQty = Math.max(0, vanItem.quantity - delivery.delivered_qty);
            db.vanInventory.upsert(route.user_id, item.product_id, route.date, newQty);
          }
        });
      } else {
        // FULL DELIVERY (EVERYTHING DELIVERED)
        finalOrderStatus = 'entregado';

        orderItems.forEach(item => {
          // Set delivered qty equal to ordered qty
          db.orderItems.update(item.id, {
            delivered_qty: item.quantity,
          });

          // Subtract stock from Van Inventory
          const vanItem = vanInventory.find(v => v.product_id === item.product_id);
          if (vanItem) {
            const newQty = Math.max(0, vanItem.quantity - item.quantity);
            db.vanInventory.upsert(route.user_id, item.product_id, route.date, newQty);
          }
        });
      }

      // Update Stop Record
      db.routeStops.update(stopId, {
        status: 'visitado',
        arrival_time: timeNow,
        departure_time: timeNow,
        notes: reason || 'Entrega realizada con éxito',
      });
    } else {
      // STOP FAILED / NO VISITADO
      finalOrderStatus = 'pendiente'; // keep order pending for next day

      // Reset items delivered quantity
      orderItems.forEach(item => {
        db.orderItems.update(item.id, { delivered_qty: 0 });
      });

      // Update Stop Record with reason
      db.routeStops.update(stopId, {
        status: 'no_visitado',
        notes: reason || 'Tienda cerrada / Cliente ausente',
      });
    }

    // Update Associated Order
    db.orders.update(stop.order_id, {
      status: finalOrderStatus,
      notes: reason ? `${order.notes || ''} [Intento fallido: ${reason}]` : order.notes,
    });

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Error al actualizar parada' };
  }
}

// VAN INVENTORY MANAGEMENT
export async function getVanInventory(userId: string, date: string) {
  const inv = db.vanInventory.findMany({ user_id: userId, date });
  const products = db.products.findMany();

  return inv.map(item => {
    const prod = products.find(p => p.id === item.product_id);
    return {
      ...item,
      product_name: prod ? prod.name : 'Producto Eliminado',
      product_category: prod ? prod.category : 'Otros',
      product_unit: prod ? prod.unit : 'unidad',
      product_stock_alert: prod ? prod.stock_alert : 0,
    };
  });
}

// Loading/Refilling products in the Van
export async function loadVanInventory(formData: any) {
  const result = VanInventoryLoadSchema.safeParse(formData);

  if (!result.success) {
    return {
      success: false,
      error: 'Formato de inventario incorrecto',
      fieldErrors: result.error.flatten().fieldErrors,
    };
  }

  const { user_id, date, items } = result.data;

  try {
    db.vanInventory.loadMultiple(user_id, date, items);
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Error al cargar furgoneta' };
  }
}

// Auto-suggest load based on pending deliveries for a specific seller and date
export async function getSuggestedVanLoad(userId: string, date: string) {
  const routesToday = db.routes.findMany({ user_id: userId, date });
  if (routesToday.length === 0) return [];

  const routeId = routesToday[0].id;
  const stops = db.routeStops.findMany({ route_id: routeId });
  const orderItems = db.orderItems.findMany();
  const products = db.products.findMany();

  const productTotals: { [prodId: string]: number } = {};

  stops.forEach(stop => {
    const items = orderItems.filter(itm => itm.order_id === stop.order_id);
    items.forEach(itm => {
      productTotals[itm.product_id] = (productTotals[itm.product_id] || 0) + itm.quantity;
    });
  });

  return Object.entries(productTotals).map(([prodId, qty]) => {
    const prod = products.find(p => p.id === prodId);
    return {
      product_id: prodId,
      product_name: prod ? prod.name : 'Producto Eliminado',
      product_unit: prod ? prod.unit : 'unidad',
      suggested_qty: qty,
      // load slightly more for buffer (e.g. + 10% or +2 units)
      buffer_qty: Math.ceil(qty * 1.1),
    };
  });
}
export async function getAlerts() {
  const orders = db.orders.findMany();
  const products = db.products.findMany();
  const vanInv = db.vanInventory.findMany();
  const unassigned = orders.filter(o => !o.user_id && o.status === 'pendiente');

  return {
    unassignedCount: unassigned.length,
    unassignedOrders: unassigned,
  };
}
export async function getDashboardStats() {
  const orders = db.orders.findMany();
  const routes = db.routes.findMany();
  const stops = db.routeStops.findMany();
  const users = db.users.findMany();

  const todayStr = new Date().toISOString().split('T')[0];
  const todayOrders = orders.filter(o => o.delivery_date === todayStr);

  const total = todayOrders.length;
  const delivered = todayOrders.filter(o => o.status === 'entregado' || o.status === 'parcial').length;
  const pending = todayOrders.filter(o => o.status === 'pendiente' || o.status === 'en_ruta').length;
  const revenue = todayOrders
    .filter(o => o.status === 'entregado' || o.status === 'parcial')
    .reduce((sum, o) => sum + o.total_amount, 0);

  // Active routes today
  const activeRoutes = routes.filter(r => r.date === todayStr);
  const enrichedRoutes = activeRoutes.map(r => {
    const user = users.find(u => u.id === r.user_id);
    const rStops = stops.filter(s => s.route_id === r.id);
    const completed = rStops.filter(s => s.status !== 'pendiente').length;
    return {
      id: r.id,
      driver_name: user ? user.name : 'Chofer',
      zone: r.zone,
      status: r.status,
      completed,
      total: rStops.length,
      percentage: rStops.length > 0 ? Math.round((completed / rStops.length) * 100) : 0,
    };
  });

  return {
    kpis: {
      total,
      delivered,
      pending,
      revenue: Math.round(revenue * 100) / 100,
    },
    routes: enrichedRoutes,
    recentOrders: orders
      .slice(-5)
      .map(o => {
        const store = db.stores.findFirst({ id: o.store_id });
        return {
          id: o.id,
          store_name: store ? store.name : 'Tienda',
          total: o.total_amount,
          status: o.status,
          date: o.delivery_date
        };
      })
  };
}
