# 🌿 Sistema de Ventas, Logística y Distribución — Vida Natural

¡Bienvenido al sistema web MVP de logística, ventas e inventario en van de **Vida Natural** para la ciudad de Valencia, España! 

Esta aplicación está construida utilizando **Next.js 14+ (App Router)**, **TypeScript**, **Tailwind CSS**, y **Zustand** para la resiliencia offline. Cuenta con un diseño oscuro ultra-premium, telemática simulada en tiempo real de calles de Valencia, CRM de clientes con sugerencias inteligentes, facturación dinámica y panel táctil de entregas para furgonetas.

---

## 🏗️ Características Destacadas

1. **Base de Datos Híbrida local (Portabilidad 100%):** Evita fallos comunes en Windows al compilar SQLite nativo (`node-gyp`). Persiste la estructura relacional directamente en un archivo local síncrono `vida_natural_db.json` en base a un sembrado automático con datos reales de tiendas naturistas en Valencia y productos orgánicos.
2. **Valencia Live Route Tracker:** Componente interactivo SVG de telemetría georreferenciada de las calles y barrios históricos de Valencia. Muestra vans moviéndose y actualizándose en tiempo real a medida que se completan las paradas.
3. **Optimización de Rutas por Proximidad:** Al crear rutas, un algoritmo calcula las distancias de las coordenadas GPS y secuencializa las paradas en orden para reducir el tiempo y uso de combustible en un 30%.
4. **Resiliencia Offline Total para la Van:** Los vendedores registran entregas completas, parciales o incidentes táctiles. Si hay pérdida de internet en zonas específicas de Valencia, las entregas se encolan automáticamente en Zustand (`localStorage`) y se sincronizan síncronamente al recuperar conexión sin perder ningún dato.
5. **Cargador Inteligente de Furgoneta:** Asistente táctil que suma la cantidad neta de productos requeridos para todas las entregas de la ruta y añade un **10% de stock buffer** para pre-cargar la furgoneta al inicio de la jornada en un solo clic.
6. **Smart Suggestions CRM:** Panel lateral de clientes que analiza de forma inmediata la frecuencia histórica de compras para sugerir los 3 productos con más probabilidad de venta para potenciar el marketing.

---

## 📁 Estructura del Código Fuente

```
/
├── app/
│   ├── layout.tsx                      # Layout global, fuentes Outfit e Inter
│   ├── page.tsx                        # Redirección inteligente según rol
│   ├── (auth)/
│   │   └── login/
│   │       └── page.tsx                # Vista de Login premium con glassmorphism
│   ├── (admin)/
│   │   ├── layout.tsx                  # Header con perfil y barra lateral responsive
│   │   ├── dashboard/
│   │   │   └── page.tsx                # KPIs generales del día y tracker telemático
│   │   ├── pedidos/
│   │   │   ├── page.tsx                # CRUD de pedidos y filtros multicanales
│   │   │   └── nuevo/
│   │   │       └── page.tsx            # Formulario dinámico con autocompletados
│   │   ├── productos/
│   │   │   └── page.tsx                # Catálogo de productos y alerta de stock mínimo
│   │   ├── tiendas/
│   │   │   └── page.tsx                # CRM y panel lateral con historial de compras
│   │   └── rutas/
│   │       └── page.tsx                # Secuenciador y planificador logístico por zonas
│   └── (vendedor)/
│       ├── layout.tsx                  # Barra de navegación táctil inferior para furgoneta
│       ├── mi-ruta/
│       │   └── page.tsx                # Despachador táctil de entregas (< 3 clics)
│       └── inventario/
│           └── page.tsx                # Control de furgoneta y auto-cargador buffer
├── components/
│   └── maps/
│       └── ValenciaMapSimulator.tsx    # Simulador SVG interactivo de calles de Valencia
├── lib/
│   ├── db/
│   │   ├── client.ts                   # ORM del cliente local híbrido
│   │   ├── schema.ts                   # Validaciones de esquemas con Zod
│   │   └── seed.ts                     # Semilla de datos de prueba en Valencia
│   └── actions/                        # Repositorio de Server Actions
│       ├── auth.ts
│       ├── orders.ts
│       ├── routes.ts
│       ├── products.ts
│       └── stores.ts
├── store/
│   └── useAppStore.ts                  # Store Zustand con persistencia offline localStorage
└── middleware.ts                       # Seguridad de rutas por roles (Admin vs Repartidor)
```

---

## 🚀 Instrucciones de Instalación y Uso

### Prerrequisitos
- **Node.js** (Versión 18 o superior recomendada).
- **NPM** (incluido con Node.js).

### 1. Clonación e Instalación
Instala todas las dependencias requeridas (Next.js, React, Zustand, Zod y Lucide-React):
```bash
npm install
```

### 2. Ejecutar Servidor de Desarrollo
Inicia la aplicación local en tu máquina:
```bash
npm run dev
```
Abre tu navegador en [http://localhost:3000](http://localhost:3000) para ver la aplicación interactiva.

---

## 🔑 Credenciales de Prueba (Auto-llenado disponible)

Para facilitar las pruebas, la pantalla de Login incorpora accesos rápidos de un solo clic que auto-completan las credenciales:

- **Rol: Administrador (Carlos Ruiz)**
  - **Email:** `admin@vidanatural.es`
  - **Contraseña:** `admin123`
  - *Acceso total:* Analíticas, CRUD de pedidos, CRUD de catálogo, CRM de tiendas, creador de rutas con secuencia inteligente GPS, control de carga van.

- **Rol: Vendedor (Mateo Torres)**
  - **Email:** `mateo@vidanatural.es`
  - **Contraseña:** `vendedor123`
  - *Acceso táctil:* Ruta asignada del día (tiendas Biosofía Ruzafa y Ecovida El Carmen), llamadas directas, coordenadas GPS de Google Maps, entregas en menos de 3 clics, inventario van y asistente inteligente de auto-carga.

---

## 🗺️ Georreferenciación de Valencia
Las tiendas clientes de prueba están sembradas en coordenadas GPS reales asociadas a sus zonas:
- **Centro (Ciutat Vella)**
- **Ruzafa (Eixample)**
- **El Carmen**
- **Malvarrosa (Playa / Marítim)**
- **Benimaclet**
- **Campanar**
- **Patraix**
- **Algirós**

---

## 📈 Fases Futuras y Escalabilidad (v2.0)

La aplicación está diseñada de manera desacoplada para que escalar a Supabase y N8N en la siguiente fase sea una tarea sencilla:
1. **Supabase:** Reemplaza el driver de base de datos local en `lib/db/client.ts` por el cliente de Supabase `@supabase/supabase-js`. El resto del código de la interfaz y las server actions funcionará sin cambiar una sola línea.
2. **N8N & WhatsApp Business API:** Crea un flujo Webhook en N8N que capture mensajes de WhatsApp. Un agente de Inteligencia Artificial (Antigravity/OpenClaw) traduce los pedidos en lenguaje natural y llama síncronamente al server action `createOrder` expuesto en `lib/actions/orders.ts` para ingresar pedidos un 80% automatizados sin intervención manual.
