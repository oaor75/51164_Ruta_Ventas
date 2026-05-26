import { DatabaseStructure } from './client';
import { User, Store, Product, Order, OrderItem, Route, RouteStop } from '@/types';

export function seedDatabase(db: any): DatabaseStructure {
  const users: User[] = [
    {
      id: 'usr-admin-1111-2222-333333333333',
      email: 'admin@vidanatural.es',
      password_hash: 'admin123', // stored plain for simplicity in local custom dev auth
      name: 'Carlos Ruiz',
      role: 'admin',
      phone: '+34 600 111 222',
      created_at: new Date().toISOString(),
    },
    {
      id: 'usr-vended-1111-2222-333333333333',
      email: 'mateo@vidanatural.es',
      password_hash: 'vendedor123',
      name: 'Mateo Torres',
      role: 'vendedor',
      phone: '+34 600 222 333',
      created_at: new Date().toISOString(),
    },
    {
      id: 'usr-vended-4444-5555-666666666666',
      email: 'lucia@vidanatural.es',
      password_hash: 'vendedor123',
      name: 'Lucía Gómez',
      role: 'vendedor',
      phone: '+34 600 333 444',
      created_at: new Date().toISOString(),
    }
  ];

  const stores: Store[] = [
    {
      id: 'str-finest-1111-2222-333333333333',
      name: 'La Finestra Naturista',
      contact_name: 'Elena Pastor',
      email: 'elena@lafinestra.com',
      phone: '+34 963 123 456',
      address: 'Calle de la Paz, 14',
      zone: 'Centro',
      latitude: 39.47285,
      longitude: -0.37254,
      notes: 'Entregar preferiblemente por la mañana. Tienen escalón en la entrada.',
      preferred_products: 'Miel Pura de Romero, Tomates Valencianos Ecológicos',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'str-biosof-1111-2222-333333333333',
      name: 'Biosofía Ruzafa',
      contact_name: 'Joan Ribó',
      email: 'info@biosofiaruzafa.es',
      phone: '+34 963 456 789',
      address: 'Carrer de Sueca, 32',
      zone: 'Ruzafa',
      latitude: 39.46231,
      longitude: -0.37612,
      notes: 'Horario comercial ininterrumpido. Recibe mercancía en la puerta trasera.',
      preferred_products: 'Avena Integral en Hojuelas, Nueces de Alginet Peladas, Tomates Valencianos Ecológicos',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'str-ecovid-1111-2222-333333333333',
      name: 'Ecovida El Carmen',
      contact_name: 'María Vicent',
      email: 'maria@ecovida.es',
      phone: '+34 963 789 012',
      address: 'Carrer de Quart, 18',
      zone: 'El Carmen',
      latitude: 39.47592,
      longitude: -0.38015,
      notes: 'Zona de difícil aparcamiento. Llamar 10 minutos antes de llegar.',
      preferred_products: 'Manzanas Orgánicas Criollas, Jabón Artesanal de Caléndula, Aceite Esencial de Lavanda',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'str-herbol-1111-2222-333333333333',
      name: 'Herbolario Malvarrosa',
      contact_name: 'Paco Ferrer',
      email: 'paco@herbolariomalvarrosa.es',
      phone: '+34 963 012 345',
      address: 'Avinguda de la Malva-rosa, 85',
      zone: 'Malvarrosa',
      latitude: 39.48123,
      longitude: -0.32456,
      notes: 'Cierra los martes por la tarde. Tienda grande cerca de la playa.',
      preferred_products: 'Bebida de Almendras Vida Natural, Aceite de Oliva Virgen Extra Ecológico',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'str-natura-1111-2222-333333333333',
      name: 'Natura Benimaclet',
      contact_name: 'Sara Ortiz',
      email: 'sara@naturabenimaclet.com',
      phone: '+34 963 234 567',
      address: 'Carrer de Dolors Marqués, 12',
      zone: 'Benimaclet',
      latitude: 39.48812,
      longitude: -0.36214,
      notes: 'Clienta muy amable. Solicita sugerencias basadas en pedidos anteriores.',
      preferred_products: 'Miel Pura de Romero, Nueces de Alginet Peladas, Garbanzos Ecológicos de la Hoya',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'str-biocam-1111-2222-333333333333',
      name: 'BioCampanar',
      contact_name: 'Rubén Gómez',
      email: 'contacto@biocampanar.es',
      phone: '+34 963 345 678',
      address: 'Avinguda de Campanar, 45',
      zone: 'Campanar',
      latitude: 39.48312,
      longitude: -0.39512,
      notes: 'Fácil aparcamiento en la puerta. Recibe mercancía por las tardes.',
      preferred_products: 'Manzanas Orgánicas Criollas, Bebida de Almendras Vida Natural',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'str-vidasn-1111-2222-333333333333',
      name: 'Vida Sana Patraix',
      contact_name: 'Laura Sanz',
      email: 'laura@vidasanapatraix.es',
      phone: '+34 963 567 890',
      address: 'Carrer de Chiva, 8',
      zone: 'Patraix',
      latitude: 39.46215,
      longitude: -0.39812,
      notes: 'Suelen pagar en efectivo o transferencia el mismo día de la entrega.',
      preferred_products: 'Avena Integral en Hojuelas, Tomates Valencianos Ecológicos, Garbanzos Ecológicos de la Hoya',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'str-algiro-1111-2222-333333333333',
      name: 'Herbolario Algirós',
      contact_name: 'Andrés Gil',
      email: 'andres@herbolarioalgiros.es',
      phone: '+34 963 876 543',
      address: 'Carrer del Clariano, 6',
      zone: 'Algirós',
      latitude: 39.47612,
      longitude: -0.35123,
      notes: 'Cerca del campus universitario. Mucha demanda de suplementos y cosmética natural.',
      preferred_products: 'Aceite Esencial de Lavanda, Jabón Artesanal de Caléndula, Suplementos Naturales',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
  ];

  const products: Product[] = [
    {
      id: 'prd-manzan-1111-2222-333333333333',
      name: 'Manzanas Orgánicas Criollas',
      category: 'Frutas y Verduras Orgánicas',
      description: 'Manzanas crujientes cultivadas sin pesticidas en la comarca de L\'Horta Nord.',
      price: 3.50,
      unit: 'kg',
      stock_alert: 20,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'prd-tomate-1111-2222-333333333333',
      name: 'Tomates Valencianos Ecológicos',
      category: 'Frutas y Verduras Orgánicas',
      description: 'Tomate de variedad autóctona valenciana, jugoso y de intenso sabor tradicional.',
      price: 4.20,
      unit: 'kg',
      stock_alert: 15,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'prd-mielro-1111-2222-333333333333',
      name: 'Miel Pura de Romero',
      category: 'Productos de Apicultura',
      description: 'Miel artesanal de apicultores locales recolectada en la Sierra Calderona, tarro de 500g.',
      price: 8.90,
      unit: 'unidad',
      stock_alert: 10,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'prd-avenai-1111-2222-333333333333',
      name: 'Avena Integral en Hojuelas',
      category: 'Granos y Cereales',
      description: 'Copos de avena integral 100% biológicos para desayuno, caja de 1kg.',
      price: 2.80,
      unit: 'caja',
      stock_alert: 25,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'prd-garban-1111-2222-333333333333',
      name: 'Garbanzos Ecológicos de la Hoya',
      category: 'Legumbres',
      description: 'Garbanzo castellano de cocción rápida cultivado ecológicamente, bolsa de 1kg.',
      price: 3.10,
      unit: 'kg',
      stock_alert: 15,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'prd-nueces-1111-2222-333333333333',
      name: 'Nueces de Alginet Peladas',
      category: 'Frutos Secos',
      description: 'Nueces peladas de la huerta valenciana con alto contenido en Omega 3, bolsa de 500g.',
      price: 5.50,
      unit: 'unidad',
      stock_alert: 8,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'prd-almend-1111-2222-333333333333',
      name: 'Bebida de Almendras Vida Natural',
      category: 'Bebidas Vegetales',
      description: 'Bebida vegetal sin azúcar añadido y con almendras seleccionadas, cartón de 1 litro.',
      price: 1.95,
      unit: 'litro',
      stock_alert: 30,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'prd-jabon-1111-2222-333333333333',
      name: 'Jabón Artesanal de Caléndula',
      category: 'Cosmética Natural',
      description: 'Jabón sólido hidratante para pieles sensibles a base de caléndula orgánica.',
      price: 4.50,
      unit: 'unidad',
      stock_alert: 12,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'prd-aceite-1111-2222-333333333333',
      name: 'Aceite Esencial de Lavanda',
      category: 'Cosmética Natural',
      description: 'Aceite esencial 100% puro y biológico destilado al vapor, frasco de 10ml.',
      price: 12.00,
      unit: 'unidad',
      stock_alert: 5,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'prd-aove-1111-2222-333333333333',
      name: 'Aceite de Oliva Virgen Extra Ecológico',
      category: 'Aceites y Condimentos',
      description: 'Aceite de primera prensada en frío de olivos valencianos, botella de 1 litro.',
      price: 9.50,
      unit: 'litro',
      stock_alert: 20,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
  ];

  // Dates for seeding
  const todayStr = new Date().toISOString().split('T')[0];
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  // Seed standard orders
  const orders: Order[] = [
    // Historical order from yesterday (complete)
    {
      id: 'ord-yester-1111-2222-333333333333',
      store_id: 'str-finest-1111-2222-333333333333', // La Finestra
      user_id: 'usr-vended-1111-2222-333333333333',  // Mateo
      order_date: yesterdayStr,
      delivery_date: yesterdayStr,
      status: 'entregado',
      total_amount: 58.70,
      notes: 'Entrega realizada sin contratiempos por la mañana.',
      source: 'whatsapp',
      created_at: yesterday.toISOString(),
      updated_at: yesterday.toISOString(),
    },
    // Active orders for TODAY
    {
      id: 'ord-today1-1111-2222-333333333333',
      store_id: 'str-biosof-1111-2222-333333333333', // Biosofía Ruzafa
      user_id: 'usr-vended-1111-2222-333333333333',  // Mateo
      order_date: todayStr,
      delivery_date: todayStr,
      status: 'pendiente',
      total_amount: 104.90,
      notes: 'Solicitan avena urgente por rotura de stock en tienda.',
      source: 'telefono',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'ord-today2-1111-2222-333333333333',
      store_id: 'str-ecovid-1111-2222-333333333333', // Ecovida El Carmen
      user_id: 'usr-vended-1111-2222-333333333333',  // Mateo
      order_date: todayStr,
      delivery_date: todayStr,
      status: 'pendiente',
      total_amount: 53.00,
      notes: 'Revisar si queda jabón de caléndula en stock.',
      source: 'whatsapp',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'ord-today3-1111-2222-333333333333',
      store_id: 'str-herbol-1111-2222-333333333333', // Herbolario Malvarrosa
      user_id: 'usr-vended-4444-5555-666666666666',  // Lucía
      order_date: todayStr,
      delivery_date: todayStr,
      status: 'pendiente',
      total_amount: 67.50,
      notes: 'Pedido entrado a través del formulario web.',
      source: 'web',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    // Unassigned orders (alert trigger)
    {
      id: 'ord-unassi-1111-2222-333333333333',
      store_id: 'str-natura-1111-2222-333333333333', // Natura Benimaclet
      user_id: '', // Unassigned
      order_date: todayStr,
      delivery_date: todayStr,
      status: 'pendiente',
      total_amount: 44.50,
      notes: 'Mensaje de WhatsApp para programar ruta hoy.',
      source: 'whatsapp',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
  ];

  const order_items: OrderItem[] = [
    // Yesterday items
    {
      id: 'itm-yest01-1111-2222-333333333333',
      order_id: 'ord-yester-1111-2222-333333333333',
      product_id: 'prd-mielro-1111-2222-333333333333', // Miel (8.90)
      quantity: 5,
      unit_price: 8.90,
      delivered_qty: 5,
      created_at: yesterday.toISOString(),
    },
    {
      id: 'itm-yest02-1111-2222-333333333333',
      order_id: 'ord-yester-1111-2222-333333333333',
      product_id: 'prd-tomate-1111-2222-333333333333', // Tomates (4.20)
      quantity: 3.3,
      unit_price: 4.20,
      delivered_qty: 3.3,
      created_at: yesterday.toISOString(),
    },
    // Today Order 1 items (Biosofía)
    {
      id: 'itm-tod101-1111-2222-333333333333',
      order_id: 'ord-today1-1111-2222-333333333333',
      product_id: 'prd-avenai-1111-2222-333333333333', // Avena (2.80)
      quantity: 15,
      unit_price: 2.80,
      delivered_qty: 0,
      created_at: new Date().toISOString(),
    },
    {
      id: 'itm-tod102-1111-2222-333333333333',
      order_id: 'ord-today1-1111-2222-333333333333',
      product_id: 'prd-nueces-1111-2222-333333333333', // Nueces (5.50)
      quantity: 8,
      unit_price: 5.50,
      delivered_qty: 0,
      created_at: new Date().toISOString(),
    },
    {
      id: 'itm-tod103-1111-2222-333333333333',
      order_id: 'ord-today1-1111-2222-333333333333',
      product_id: 'prd-tomate-1111-2222-333333333333', // Tomates (4.20)
      quantity: 4.5,
      unit_price: 4.20,
      delivered_qty: 0,
      created_at: new Date().toISOString(),
    },
    // Today Order 2 items (Ecovida)
    {
      id: 'itm-tod201-1111-2222-333333333333',
      order_id: 'ord-today2-1111-2222-333333333333',
      product_id: 'prd-manzan-1111-2222-333333333333', // Manzanas (3.50)
      quantity: 10,
      unit_price: 3.50,
      delivered_qty: 0,
      created_at: new Date().toISOString(),
    },
    {
      id: 'itm-tod202-1111-2222-333333333333',
      order_id: 'ord-today2-1111-2222-333333333333',
      product_id: 'prd-jabon-1111-2222-333333333333', // Jabon (4.50)
      quantity: 4,
      unit_price: 4.50,
      delivered_qty: 0,
      created_at: new Date().toISOString(),
    },
    // Today Order 3 items (Herbolario Malvarrosa)
    {
      id: 'itm-tod301-1111-2222-333333333333',
      order_id: 'ord-today3-1111-2222-333333333333',
      product_id: 'prd-almend-1111-2222-333333333333', // Almendra (1.95)
      quantity: 20,
      unit_price: 1.95,
      delivered_qty: 0,
      created_at: new Date().toISOString(),
    },
    {
      id: 'itm-tod302-1111-2222-333333333333',
      order_id: 'ord-today3-1111-2222-333333333333',
      product_id: 'prd-aove-1111-2222-333333333333', // AOVE (9.50)
      quantity: 3,
      unit_price: 9.50,
      delivered_qty: 0,
      created_at: new Date().toISOString(),
    },
    // Unassigned Order items (Natura Benimaclet)
    {
      id: 'itm-unas01-1111-2222-333333333333',
      order_id: 'ord-unassi-1111-2222-333333333333',
      product_id: 'prd-mielro-1111-2222-333333333333', // Miel (8.90)
      quantity: 5,
      unit_price: 8.90,
      delivered_qty: 0,
      created_at: new Date().toISOString(),
    }
  ];

  // Route for Mateo (vendedor1) TODAY
  const routes: Route[] = [
    {
      id: 'rut-today1-1111-2222-333333333333',
      user_id: 'usr-vended-1111-2222-333333333333',
      date: todayStr,
      zone: 'Ruzafa y El Carmen',
      status: 'activa',
      notes: 'Ruta con entregas clave en el centro histórico y Ruzafa.',
      created_at: new Date().toISOString(),
    }
  ];

  const route_stops: RouteStop[] = [
    {
      id: 'stp-today1-1111-2222-333333333333',
      route_id: 'rut-today1-1111-2222-333333333333',
      store_id: 'str-biosof-1111-2222-333333333333', // Biosofia Ruzafa
      order_id: 'ord-today1-1111-2222-333333333333',
      stop_order: 1,
      status: 'pendiente',
      created_at: new Date().toISOString(),
    },
    {
      id: 'stp-today2-1111-2222-333333333333',
      route_id: 'rut-today1-1111-2222-333333333333',
      store_id: 'str-ecovid-1111-2222-333333333333', // Ecovida El Carmen
      order_id: 'ord-today2-1111-2222-333333333333',
      stop_order: 2,
      status: 'pendiente',
      created_at: new Date().toISOString(),
    }
  ];

  // Populate Mateo's Van Inventory TODAY (needs to match items of his assigned orders)
  const van_inventory = [
    // Mateo's van
    {
      id: crypto.randomUUID(),
      user_id: 'usr-vended-1111-2222-333333333333',
      product_id: 'prd-avenai-1111-2222-333333333333', // Avena: needs 15
      quantity: 20, // Loaded 20 (has 5 extra)
      date: todayStr,
      updated_at: new Date().toISOString(),
    },
    {
      id: crypto.randomUUID(),
      user_id: 'usr-vended-1111-2222-333333333333',
      product_id: 'prd-nueces-1111-2222-333333333333', // Nueces: needs 8
      quantity: 10, // Loaded 10 (has 2 extra)
      date: todayStr,
      updated_at: new Date().toISOString(),
    },
    {
      id: crypto.randomUUID(),
      user_id: 'usr-vended-1111-2222-333333333333',
      product_id: 'prd-tomate-1111-2222-333333333333', // Tomates: needs 4.5
      quantity: 8.0, // Loaded 8 (has 3.5 extra)
      date: todayStr,
      updated_at: new Date().toISOString(),
    },
    {
      id: crypto.randomUUID(),
      user_id: 'usr-vended-1111-2222-333333333333',
      product_id: 'prd-manzan-1111-2222-333333333333', // Manzanas: needs 10
      quantity: 15, // Loaded 15 (has 5 extra)
      date: todayStr,
      updated_at: new Date().toISOString(),
    },
    {
      id: crypto.randomUUID(),
      user_id: 'usr-vended-1111-2222-333333333333',
      product_id: 'prd-jabon-1111-2222-333333333333', // Jabon: needs 4
      quantity: 5, // Loaded 5 (has 1 extra)
      date: todayStr,
      updated_at: new Date().toISOString(),
    }
  ];

  return {
    users,
    stores,
    products,
    orders,
    order_items,
    routes,
    route_stops,
    van_inventory,
  };
}
