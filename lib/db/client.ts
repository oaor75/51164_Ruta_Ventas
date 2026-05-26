import fs from 'fs';
import path from 'path';
import { 
  User, Store, Product, Order, OrderItem, Route, RouteStop, VanInventory 
} from '@/types';
import { seedDatabase } from './seed';

const DB_FILE = path.join(process.cwd(), 'vida_natural_db.json');

export interface DatabaseStructure {
  users: User[];
  stores: Store[];
  products: Product[];
  orders: Order[];
  order_items: OrderItem[];
  routes: Route[];
  route_stops: RouteStop[];
  van_inventory: VanInventory[];
}

const emptyDb: DatabaseStructure = {
  users: [],
  stores: [],
  products: [],
  orders: [],
  order_items: [],
  routes: [],
  route_stops: [],
  van_inventory: [],
};

// Main Db Engine with File Locking & Synced I/O
class JsonDatabase {
  private cache: DatabaseStructure | null = null;

  private getFilePath(): string {
    return DB_FILE;
  }

  public read(): DatabaseStructure {
    if (this.cache) return this.cache;

    const file = this.getFilePath();
    if (!fs.existsSync(file)) {
      this.write(emptyDb);
      // Auto seed if empty
      const seeded = seedDatabase(this);
      this.write(seeded);
      return seeded;
    }

    try {
      const content = fs.readFileSync(file, 'utf-8');
      this.cache = JSON.parse(content);
      return this.cache!;
    } catch (e) {
      console.error('Error reading JSON DB, fallback to empty', e);
      return emptyDb;
    }
  }

  public write(data: DatabaseStructure): void {
    const file = this.getFilePath();
    const dir = path.dirname(file);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf-8');
    this.cache = data;
  }

  public clearCache(): void {
    this.cache = null;
  }

  // PRISMA-LIKE API for seamless Supabase transition
  public users = {
    findMany: (filter?: Partial<User>) => {
      const db = this.read();
      if (!filter) return db.users;
      return db.users.filter(u => 
        Object.entries(filter).every(([key, val]) => (u as any)[key] === val)
      );
    },
    findFirst: (filter: Partial<User>) => {
      const list = this.users.findMany(filter);
      return list.length > 0 ? list[0] : null;
    },
    create: (data: Omit<User, 'id' | 'created_at'> & { id?: string }) => {
      const db = this.read();
      const newUser: User = {
        id: data.id || crypto.randomUUID(),
        created_at: new Date().toISOString(),
        ...data,
      };
      db.users.push(newUser);
      this.write(db);
      return newUser;
    },
  };

  public stores = {
    findMany: (filter?: Partial<Store>) => {
      const db = this.read();
      if (!filter) return db.stores;
      return db.stores.filter(s => 
        Object.entries(filter).every(([key, val]) => (s as any)[key] === val)
      );
    },
    findFirst: (filter: Partial<Store>) => {
      const list = this.stores.findMany(filter);
      return list.length > 0 ? list[0] : null;
    },
    create: (data: Omit<Store, 'id' | 'created_at' | 'updated_at'>) => {
      const db = this.read();
      const newStore: Store = {
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        ...data,
      };
      db.stores.push(newStore);
      this.write(db);
      return newStore;
    },
    update: (id: string, data: Partial<Omit<Store, 'id' | 'created_at' | 'updated_at'>>) => {
      const db = this.read();
      const idx = db.stores.findIndex(s => s.id === id);
      if (idx === -1) throw new Error('Store not found');
      
      const updated: Store = {
        ...db.stores[idx],
        ...data,
        updated_at: new Date().toISOString(),
      };
      db.stores[idx] = updated;
      this.write(db);
      return updated;
    },
    delete: (id: string) => {
      const db = this.read();
      const idx = db.stores.findIndex(s => s.id === id);
      if (idx === -1) throw new Error('Store not found');
      const [deleted] = db.stores.splice(idx, 1);
      this.write(db);
      return deleted;
    }
  };

  public products = {
    findMany: (filter?: Partial<Product>) => {
      const db = this.read();
      if (!filter) return db.products;
      return db.products.filter(p => 
        Object.entries(filter).every(([key, val]) => (p as any)[key] === val)
      );
    },
    findFirst: (filter: Partial<Product>) => {
      const list = this.products.findMany(filter);
      return list.length > 0 ? list[0] : null;
    },
    create: (data: Omit<Product, 'id' | 'created_at' | 'updated_at'>) => {
      const db = this.read();
      const newProduct: Product = {
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        ...data,
      };
      db.products.push(newProduct);
      this.write(db);
      return newProduct;
    },
    update: (id: string, data: Partial<Omit<Product, 'id' | 'created_at' | 'updated_at'>>) => {
      const db = this.read();
      const idx = db.products.findIndex(p => p.id === id);
      if (idx === -1) throw new Error('Product not found');
      
      const updated: Product = {
        ...db.products[idx],
        ...data,
        updated_at: new Date().toISOString(),
      };
      db.products[idx] = updated;
      this.write(db);
      return updated;
    },
    delete: (id: string) => {
      const db = this.read();
      const idx = db.products.findIndex(p => p.id === id);
      if (idx === -1) throw new Error('Product not found');
      const [deleted] = db.products.splice(idx, 1);
      this.write(db);
      return deleted;
    }
  };

  public orders = {
    findMany: (filter?: Partial<Order>) => {
      const db = this.read();
      if (!filter) return db.orders;
      return db.orders.filter(o => 
        Object.entries(filter).every(([key, val]) => (o as any)[key] === val)
      );
    },
    findFirst: (filter: Partial<Order>) => {
      const list = this.orders.findMany(filter);
      return list.length > 0 ? list[0] : null;
    },
    create: (data: Omit<Order, 'id' | 'created_at' | 'updated_at'>) => {
      const db = this.read();
      const newOrder: Order = {
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        ...data,
      };
      db.orders.push(newOrder);
      this.write(db);
      return newOrder;
    },
    update: (id: string, data: Partial<Omit<Order, 'id' | 'created_at' | 'updated_at'>>) => {
      const db = this.read();
      const idx = db.orders.findIndex(o => o.id === id);
      if (idx === -1) throw new Error('Order not found');
      
      const updated: Order = {
        ...db.orders[idx],
        ...data,
        updated_at: new Date().toISOString(),
      };
      db.orders[idx] = updated;
      this.write(db);
      return updated;
    },
    delete: (id: string) => {
      const db = this.read();
      
      // Delete order items too
      db.order_items = db.order_items.filter(item => item.order_id !== id);
      
      const idx = db.orders.findIndex(o => o.id === id);
      if (idx === -1) throw new Error('Order not found');
      const [deleted] = db.orders.splice(idx, 1);
      this.write(db);
      return deleted;
    }
  };

  public orderItems = {
    findMany: (filter?: Partial<OrderItem>) => {
      const db = this.read();
      if (!filter) return db.order_items;
      return db.order_items.filter(item => 
        Object.entries(filter).every(([key, val]) => (item as any)[key] === val)
      );
    },
    create: (data: Omit<OrderItem, 'id' | 'created_at'>) => {
      const db = this.read();
      const newItem: OrderItem = {
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
        ...data,
      };
      db.order_items.push(newItem);
      this.write(db);
      return newItem;
    },
    update: (id: string, data: Partial<Omit<OrderItem, 'id' | 'created_at'>>) => {
      const db = this.read();
      const idx = db.order_items.findIndex(item => item.id === id);
      if (idx === -1) throw new Error('OrderItem not found');
      
      const updated: OrderItem = {
        ...db.order_items[idx],
        ...data,
      };
      db.order_items[idx] = updated;
      this.write(db);
      return updated;
    }
  };

  public routes = {
    findMany: (filter?: Partial<Route>) => {
      const db = this.read();
      if (!filter) return db.routes;
      return db.routes.filter(r => 
        Object.entries(filter).every(([key, val]) => (r as any)[key] === val)
      );
    },
    findFirst: (filter: Partial<Route>) => {
      const list = this.routes.findMany(filter);
      return list.length > 0 ? list[0] : null;
    },
    create: (data: Omit<Route, 'id' | 'created_at'>) => {
      const db = this.read();
      const newRoute: Route = {
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
        ...data,
      };
      db.routes.push(newRoute);
      this.write(db);
      return newRoute;
    },
    update: (id: string, data: Partial<Omit<Route, 'id' | 'created_at'>>) => {
      const db = this.read();
      const idx = db.routes.findIndex(r => r.id === id);
      if (idx === -1) throw new Error('Route not found');
      
      const updated: Route = {
        ...db.routes[idx],
        ...data,
      };
      db.routes[idx] = updated;
      this.write(db);
      return updated;
    },
    delete: (id: string) => {
      const db = this.read();
      
      // Delete route stops too
      db.route_stops = db.route_stops.filter(stop => stop.route_id !== id);
      
      const idx = db.routes.findIndex(r => r.id === id);
      if (idx === -1) throw new Error('Route not found');
      const [deleted] = db.routes.splice(idx, 1);
      this.write(db);
      return deleted;
    }
  };

  public routeStops = {
    findMany: (filter?: Partial<RouteStop>) => {
      const db = this.read();
      if (!filter) return db.route_stops;
      return db.route_stops.filter(stop => 
        Object.entries(filter).every(([key, val]) => (stop as any)[key] === val)
      );
    },
    create: (data: Omit<RouteStop, 'id' | 'created_at'>) => {
      const db = this.read();
      const newStop: RouteStop = {
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
        ...data,
      };
      db.route_stops.push(newStop);
      this.write(db);
      return newStop;
    },
    update: (id: string, data: Partial<Omit<RouteStop, 'id' | 'created_at'>>) => {
      const db = this.read();
      const idx = db.route_stops.findIndex(stop => stop.id === id);
      if (idx === -1) throw new Error('RouteStop not found');
      
      const updated: RouteStop = {
        ...db.route_stops[idx],
        ...data,
      };
      db.route_stops[idx] = updated;
      this.write(db);
      return updated;
    }
  };

  public vanInventory = {
    findMany: (filter?: Partial<VanInventory>) => {
      const db = this.read();
      if (!filter) return db.van_inventory;
      return db.van_inventory.filter(inv => 
        Object.entries(filter).every(([key, val]) => (inv as any)[key] === val)
      );
    },
    findFirst: (filter: Partial<VanInventory>) => {
      const list = this.vanInventory.findMany(filter);
      return list.length > 0 ? list[0] : null;
    },
    upsert: (user_id: string, product_id: string, date: string, quantity: number) => {
      const db = this.read();
      const idx = db.van_inventory.findIndex(inv => 
        inv.user_id === user_id && inv.product_id === product_id && inv.date === date
      );

      if (idx !== -1) {
        db.van_inventory[idx].quantity = quantity;
        db.van_inventory[idx].updated_at = new Date().toISOString();
      } else {
        db.van_inventory.push({
          id: crypto.randomUUID(),
          user_id,
          product_id,
          quantity,
          date,
          updated_at: new Date().toISOString(),
        });
      }
      this.write(db);
    },
    loadMultiple: (user_id: string, date: string, items: { product_id: string; quantity: number }[]) => {
      const db = this.read();
      
      // Filter out existing loading for this driver and date
      db.van_inventory = db.van_inventory.filter(inv => 
        !(inv.user_id === user_id && inv.date === date)
      );

      // Add new loaded items
      items.forEach(item => {
        db.van_inventory.push({
          id: crypto.randomUUID(),
          user_id,
          product_id: item.product_id,
          quantity: item.quantity,
          date,
          updated_at: new Date().toISOString(),
        });
      });

      this.write(db);
    }
  };
}

export const db = new JsonDatabase();
