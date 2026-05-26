# Product Requirements Document (PRD)
## Sistema de Ventas, Logística y Distribución de Productos Naturales — Vida Natural
**Versión:** 1.0 (MVP)
**Fecha:** Mayo 2026
**Autor:** Arquitecto de Software
**Estado:** Borrador para revisión

---

## Índice

1. [Resumen Ejecutivo](#1-resumen-ejecutivo)
2. [Contexto y Problema](#2-contexto-y-problema)
3. [Objetivos del Producto](#3-objetivos-del-producto)
4. [Alcance de la Versión 1.0](#4-alcance-de-la-versión-10)
5. [Usuarios y Roles](#5-usuarios-y-roles)
6. [Modelo de Datos](#6-modelo-de-datos)
7. [Pantallas y Flujos](#7-pantallas-y-flujos)
8. [Requerimientos Funcionales](#8-requerimientos-funcionales)
9. [Requerimientos No Funcionales](#9-requerimientos-no-funcionales)
10. [Arquitectura Técnica](#10-arquitectura-técnica)
11. [Automatizaciones y Agentes](#11-automatizaciones-y-agentes)
12. [Criterios de Aceptación](#12-criterios-de-aceptación)
13. [Roadmap y Fases Futuras](#13-roadmap-y-fases-futuras)
14. [Supuestos y Restricciones](#14-supuestos-y-restricciones)
15. [Glosario](#15-glosario)

---

## 1. Resumen Ejecutivo

Se requiere construir un sistema web completo para **Vida Natural**, empresa dedicada a la distribución de productos orgánicos a tiendas naturistas en Valencia. La aplicación gestionará el ciclo completo: recepción de pedidos (teléfono/WhatsApp), asignación a rutas de reparto, seguimiento de entregas y gestión de inventario en la van.

La aplicación permitirá:
- Captura automática de pedidos vía WhatsApp
- Organización inteligente de rutas por zonas de Valencia
- Visualización en tiempo real del estado de cada entrega
- Gestión de inventario en la van del vendedor
- Reportes de ventas y rendimiento por ruta

---

## 2. Contexto y Problema

Vida Natural distribuye productos orgánicos a tiendas naturistas en Valencia mediante una van de reparto. Actualmente enfrentan:

- **Pedidos dispersos:** Los pedidos llegan por teléfono y WhatsApp sin un sistema centralizado
- **Rutas ineficientes:** Los vendedores no tienen una ruta optimizada, perdiendo tiempo y combustible
- **Sin visibilidad:** No se sabe en tiempo real qué tiendas fueron visitadas ni qué se entregó
- **Inventario descontrolado:** No hay control de qué productos lleva cada vendedor ni qué queda en la van
- **Sin historial:** No existe registro de pedidos anteriores ni preferencias de las tiendas

---

## 3. Objetivos del Producto

| # | Objetivo | Métrica de éxito |
|---|----------|-----------------|
| 1 | Centralizar todos los pedidos en un único sistema | 100% de pedidos registrados automáticamente |
| 2 | Optimizar rutas de reparto por zonas | Reducción del 30% en tiempo de ruta |
| 3 | Visibilidad en tiempo real del estado de entregas | Actualización en < 5 segundos |
| 4 | Control de inventario en la van | 0 productos perdidos o no entregados |
| 5 | Captura automática de pedidos por WhatsApp | 80% de pedidos ingresan sin intervención manual |
| 6 | Historial de pedidos por tienda | Cada tienda tiene historial completo accesible |

---

## 4. Alcance de la Versión 1.0

### ✅ Incluido en v1.0
- Recepción de pedidos vía formulario web y entrada manual
- Asignación de pedidos a rutas por zonas de Valencia
- Vista de ruta del día para el vendedor (lista ordenada de tiendas)
- Control de entregas (entregado / parcial / no entregado)
- Gestión básica de inventario en la van
- Dashboard de pedidos del día
- Autenticación básica (administrador y vendedor)
- Base de datos SQLite local

### ❌ Excluido de v1.0 (fases futuras)
- Integración con WhatsApp API para pedidos automáticos
- Optimización de rutas con algoritmo (Google Maps API)
- App móvil nativa para vendedores
- Sistema de facturación integrado
- Pasarela de pagos
- Notificaciones automáticas a tiendas
- Reportes avanzados y analytics
- Integración con ERP o contabilidad

---

## 5. Usuarios y Roles

### v1.0 — Dos roles principales

| Acción | Administrador | Vendedor |
|--------|--------------|----------|
| Ver todos los pedidos | ✅ | Solo los de su ruta |
| Crear/editar pedidos | ✅ | ❌ |
| Asignar pedidos a rutas | ✅ | ❌ |
| Ver su ruta del día | ✅ | ✅ |
| Marcar entregas | ✅ | ✅ |
| Gestionar inventario en van | ✅ | ✅ (solo su van) |
| Ver historial de tiendas | ✅ | ✅ |
| Gestionar catálogo de productos | ✅ | ❌ |
| Gestionar tiendas (clientes) | ✅ | ❌ |
| Ver dashboard general | ✅ | ❌ |

---

## 6. Modelo de Datos

### 6.1 Entidad: `users`

```
users
├── id              TEXT PRIMARY KEY (UUID)
├── email           TEXT UNIQUE NOT NULL
├── password_hash   TEXT NOT NULL
├── name            TEXT NOT NULL
├── role            TEXT NOT NULL DEFAULT 'vendedor'  — admin / vendedor
├── phone           TEXT
├── created_at      DATETIME DEFAULT CURRENT_TIMESTAMP
```

### 6.2 Entidad: `stores` (Tiendas Naturistas)

```
stores
├── id                  TEXT PRIMARY KEY (UUID)
├── name                TEXT NOT NULL           — Nombre de la tienda
├── contact_name        TEXT                    — Persona de contacto
├── email               TEXT
├── phone               TEXT NOT NULL
├── address             TEXT NOT NULL
├── zone                TEXT NOT NULL           — Zona de Valencia
├── latitude            REAL                    — Coordenadas GPS
├── longitude           REAL
├── notes               TEXT                    — Notas sobre la tienda
├── preferred_products  TEXT                    — Productos que suele pedir
├── created_at          DATETIME DEFAULT CURRENT_TIMESTAMP
└── updated_at          DATETIME DEFAULT CURRENT_TIMESTAMP
```

**Zonas de Valencia (ejemplos):**
- Centro
- Ruzafa
- El Carmen
- Malvarrosa
- Benimaclet
- Campanar
- Patraix
- Quatre Carreres
- Algirós
- Otros

### 6.3 Entidad: `products` (Catálogo)

```
products
├── id              TEXT PRIMARY KEY (UUID)
├── name            TEXT NOT NULL           — Nombre del producto
├── category        TEXT NOT NULL           — Categoría
├── description     TEXT
├── price           REAL NOT NULL           — Precio de venta (€)
├── unit            TEXT NOT NULL           — Unidad: kg / unidad / caja / litro
├── stock_alert     INTEGER                 — Stock mínimo de alerta
├── is_active       BOOLEAN DEFAULT true
├── created_at      DATETIME DEFAULT CURRENT_TIMESTAMP
└── updated_at      DATETIME DEFAULT CURRENT_TIMESTAMP
```

**Categorías de productos:**
- Frutas y Verduras Orgánicas
- Granos y Cereales
- Legumbres
- Frutos Secos
- Productos de Apicultura
- Bebidas Vegetales
- Suplementos Naturales
- Cosmética Natural
- Aceites y Condimentos
- Otros

### 6.4 Entidad: `orders` (Pedidos)

```
orders
├── id                  TEXT PRIMARY KEY (UUID)
├── store_id            TEXT FK → stores.id      — Tienda que realizó el pedido
├── user_id             TEXT FK → users.id        — Vendedor asignado
├── order_date          DATE NOT NULL             — Fecha del pedido
├── delivery_date       DATE NOT NULL             — Fecha de entrega programada
├── status              TEXT NOT NULL DEFAULT 'pendiente'
                          — pendiente / en_ruta / entregado / parcial / cancelado
├── total_amount        REAL                      — Total del pedido (€)
├── notes               TEXT                      — Notas del pedido
├── source              TEXT NOT NULL DEFAULT 'manual'
                          — manual / whatsapp / telefono / web
├── created_at          DATETIME DEFAULT CURRENT_TIMESTAMP
└── updated_at          DATETIME DEFAULT CURRENT_TIMESTAMP
```

### 6.5 Entidad: `order_items` (Líneas de Pedido)

```
order_items
├── id              TEXT PRIMARY KEY (UUID)
├── order_id        TEXT FK → orders.id
├── product_id      TEXT FK → products.id
├── quantity        REAL NOT NULL
├── unit_price      REAL NOT NULL
├── delivered_qty   REAL DEFAULT 0
├── notes           TEXT
└── created_at      DATETIME DEFAULT CURRENT_TIMESTAMP
```

### 6.6 Entidad: `routes` (Rutas del Día)

```
routes
├── id              TEXT PRIMARY KEY (UUID)
├── user_id         TEXT FK → users.id        — Vendedor asignado
├── date            DATE NOT NULL
├── zone            TEXT NOT NULL
├── status          TEXT NOT NULL DEFAULT 'activa'
                      — activa / en_progreso / completada
├── start_time      DATETIME
├── end_time        DATETIME
├── notes           TEXT
└── created_at      DATETIME DEFAULT CURRENT_TIMESTAMP
```

### 6.7 Entidad: `route_stops` (Paradas de la Ruta)

```
route_stops
├── id              TEXT PRIMARY KEY (UUID)
├── route_id        TEXT FK → routes.id
├── store_id        TEXT FK → stores.id
├── order_id        TEXT FK → orders.id
├── stop_order      INTEGER NOT NULL          — Orden de visita
├── status          TEXT NOT NULL DEFAULT 'pendiente'
                      — pendiente / visitado / no_visitado
├── arrival_time    DATETIME
├── departure_time  DATETIME
├── notes           TEXT
└── created_at      DATETIME DEFAULT CURRENT_TIMESTAMP
```

### 6.8 Entidad: `van_inventory` (Inventario en la Van)

```
van_inventory
├── id              TEXT PRIMARY KEY (UUID)
├── user_id         TEXT FK → users.id        — Vendedor
├── product_id      TEXT FK → products.id
├── quantity        REAL NOT NULL             — Cantidad actual en van
├── date            DATE NOT NULL             — Fecha del inventario
└── updated_at      DATETIME DEFAULT CURRENT_TIMESTAMP
```

### 6.9 Relaciones

```
users    ──< orders       (un vendedor puede tener múltiples pedidos)
users    ──< routes       (un vendedor puede tener múltiples rutas)
users    ──< van_inventory (un vendedor gestiona su inventario en van)
stores   ──< orders       (una tienda puede hacer múltiples pedidos)
orders   ──< order_items  (un pedido tiene múltiples líneas)
orders   ──| route_stops  (un pedido puede estar en una parada de ruta)
routes   ──< route_stops  (una ruta tiene múltiples paradas)
products ──< order_items  (un producto puede estar en múltiples pedidos)
products ──< van_inventory (un producto puede estar en múltiples inventarios)
```

---

## 7. Pantallas y Flujos

### 7.1 Pantalla: Login (`/login`)

**Propósito:** Autenticar al usuario.

**Elementos:**
- Campo email
- Campo contraseña
- Botón "Entrar"
- Mensaje de error inline

**Flujo:**
```
Usuario introduce credenciales
    → Validación en base de datos
    → [OK] Redirigir según rol:
        - Admin → /dashboard
        - Vendedor → /mi-ruta
    → [Error] Mostrar mensaje: "Email o contraseña incorrectos"
```

---

### 7.2 Pantalla: Dashboard Administrador (`/dashboard`)

**Propósito:** Vista general de la operación del día.

**Layout:**
- Barra superior: logo Vida Natural, fecha, avatar + logout
- KPIs del día:
  - Total de pedidos hoy
  - Pedidos entregados
  - Pedidos pendientes
  - Total facturado estimado
- Tabla de rutas activas hoy (vendedor, zona, estado, progreso)
- Tabla de pedidos recientes
- Alertas: pedidos sin asignar, tiendas con pedidos vencidos

---

### 7.3 Pantalla: Gestión de Pedidos (`/pedidos`)

**Propósito:** CRUD completo de pedidos.

**Layout:**
- Barra de búsqueda y filtros (por fecha, zona, estado, tienda)
- Tabla de pedidos con:
  - ID, Tienda, Fecha, Total, Estado, Vendedor, Zona
  - Acciones: Ver, Editar, Eliminar, Asignar a ruta
- Botón "Nuevo Pedido"

**Filtros:**
- Por fecha (hoy, esta semana, este mes, rango personalizado)
- Por estado (pendiente, en_ruta, entregado, parcial, cancelado)
- Por zona
- Por vendedor
- Por tienda

---

### 7.4 Pantalla: Nuevo/Editar Pedido (`/pedidos/nuevo` y `/pedidos/:id`)

**Propósito:** Crear o editar un pedido.

**Formulario:**
- Selección de tienda (autocomplete con búsqueda)
- Fecha de entrega
- Vendedor asignado (select)
- Tabla de productos:
  - Buscador de productos
  - Cantidad
  - Precio unitario (autocompletado del catálogo)
  - Subtotal
  - Botón eliminar línea
- Botón "Agregar producto"
- Notas del pedido
- Total calculado automáticamente

**Comportamiento:**
- Al guardar: si tiene vendedor y fecha, se sugiere asignación a ruta
- Toast de confirmación
- Redirige a lista de pedidos

---

### 7.5 Pantalla: Mi Ruta (`/mi-ruta`) — Vendedor

**Propósito:** Vista principal del vendedor para su ruta del día.

**Layout:**
- Fecha actual
- Zona asignada
- Lista ordenada de paradas (tarjetas verticales)

**Tarjeta de Parada:**
```
┌─────────────────────────────────────┐
│ #1 - Tienda "La Naturaleza"         │
│ 📍 Calle Colón 23, Ruzafa           │
│ 📞 612 345 678                      │
│ ─────────────────────────────────── │
│ 🛒 Pedido #ORD-001                  │
│    · 5 kg Manzanas Orgánicas        │
│    · 3 unidades Miel de Romero      │
│    · 2 cajas Avena en Hojuelas      │
│ ─────────────────────────────────── │
│ [Entregado] [Parcial] [No visitado] │
│ [Ver detalle]                       │
└─────────────────────────────────────┘
```

**Acciones por parada:**
- Marcar como "Entregado" (todo el pedido)
- Marcar como "Parcial" (abre modal para indicar qué se entregó)
- Marcar como "No visitado" (con campo de motivo)
- Ver detalle del pedido
- Llamar a la tienda
- Ver en mapa (enlace a Google Maps)

**Barra inferior:**
- Progreso: "3 de 8 tiendas visitadas"
- Botón "Finalizar ruta"

---

### 7.6 Pantalla: Inventario en Van (`/inventario`)

**Propósito:** Gestionar los productos que lleva el vendedor.

**Layout:**
- Fecha del inventario
- Tabla de productos en van:
  - Producto, Cantidad inicial, Cantidad actual, Diferencia
- Botón "Cargar productos" (para el inicio del día)
- Botón "Ajustar inventario"
- Alertas de productos bajos en stock

**Comportamiento:**
- Al marcar una entrega, el inventario se descuenta automáticamente
- Al marcar parcial, solo descuenta lo entregado
- Alerta cuando un producto llega a stock crítico

---

### 7.7 Pantalla: Catálogo de Productos (`/productos`)

**Propósito:** Gestión del catálogo de productos orgánicos.

**Layout:**
- Tabla de productos con: nombre, categoría, precio, unidad, stock alerta, estado
- Filtros por categoría
- Botón "Nuevo Producto"
- Acciones: Editar, Activar/Desactivar

---

### 7.8 Pantalla: Gestión de Tiendas (`/tiendas`)

**Propósito:** Gestión del directorio de tiendas naturistas.

**Layout:**
- Mapa de Valencia con ubicaciones de tiendas (vista opcional)
- Tabla de tiendas: nombre, zona, teléfono, dirección, último pedido
- Filtros por zona
- Botón "Nueva Tienda"
- Acciones: Editar, Ver historial de pedidos

---

### 7.9 Flujo de Navegación

```
/login
    └── [admin] → /dashboard
            ├── /pedidos → /pedidos/nuevo | /pedidos/:id
            ├── /productos
            ├── /tiendas
            ├── /rutas
            └── /reportes
    └── [vendedor] → /mi-ruta
            ├── /inventario
            ├── /tiendas (solo ver)
            └── /pedidos (solo los suyos)
```

---

## 8. Requerimientos Funcionales

### RF-01 Autenticación
- RF-01.1 El sistema debe requerir login para acceder a cualquier ruta.
- RF-01.2 Las rutas protegidas deben redirigir a `/login` si no hay sesión.
- RF-01.3 La sesión debe persistir entre recargas.
- RF-01.4 El usuario debe poder cerrar sesión.
- RF-01.5 Los vendedores solo ven sus rutas y pedidos asignados.

### RF-02 Gestión de Pedidos
- RF-02.1 El administrador puede crear pedidos manualmente.
- RF-02.2 Los pedidos deben incluir tienda, productos, cantidades y fecha de entrega.
- RF-02.3 El sistema debe calcular el total automáticamente.
- RF-02.4 Los pedidos pueden provenir de: manual, teléfono, WhatsApp, web.
- RF-02.5 Los pedidos deben poder asignarse a un vendedor y una fecha de entrega.

### RF-03 Rutas de Reparto
- RF-03.1 El sistema debe permitir crear rutas asignando pedidos por zona.
- RF-03.2 Cada ruta debe tener un vendedor, fecha y zona.
- RF-03.3 Las paradas de la ruta deben ordenarse por proximidad geográfica.
- RF-03.4 El vendedor debe ver su ruta del día en orden de visita.
- RF-03.5 El vendedor debe poder marcar el estado de cada entrega.

### RF-04 Control de Entregas
- RF-04.1 El vendedor puede marcar una entrega como: entregado, parcial, no visitado.
- RF-04.2 En entrega parcial, debe especificar qué productos y cantidades se entregaron.
- RF-04.3 En no visitado, debe indicar el motivo.
- RF-04.4 El estado de la entrega debe actualizarse en tiempo real.
- RF-04.5 Al entregar, el inventario de la van debe descontarse automáticamente.

### RF-05 Inventario en Van
- RF-05.1 El vendedor puede cargar productos al inicio del día.
- RF-05.2 El sistema debe descontar automáticamente del inventario las entregas realizadas.
- RF-05.3 El vendedor puede ajustar manualmente el inventario.
- RF-05.4 El sistema debe alertar cuando un producto está bajo en stock.

### RF-06 Gestión de Tiendas
- RF-06.1 El administrador puede crear, editar y desactivar tiendas.
- RF-06.2 Cada tienda debe tener: nombre, dirección, zona, teléfono, contacto.
- RF-06.3 El sistema debe mostrar el historial de pedidos por tienda.
- RF-06.4 El sistema debe sugerir productos basados en pedidos anteriores.

### RF-07 Catálogo de Productos
- RF-07.1 El administrador puede gestionar el catálogo de productos.
- RF-07.2 Cada producto tiene: nombre, categoría, descripción, precio, unidad.
- RF-07.3 Los productos pueden activarse o desactivarse.

### RF-08 Reportes y Dashboard
- RF-08.1 Dashboard con KPIs del día: pedidos, entregas, facturación.
- RF-08.2 Lista de rutas activas con progreso.
- RF-08.3 Alertas de pedidos sin asignar.
- RF-08.4 Historial de pedidos por tienda.

---

## 9. Requerimientos No Funcionales

| ID | Categoría | Requerimiento |
|---|---|---|
| RNF-01 | Rendimiento | El dashboard debe cargar en < 2 segundos |
| RNF-02 | Rendimiento | La ruta del vendedor debe cargar en < 1 segundo |
| RNF-03 | Usabilidad | La interfaz debe ser operable sin formación previa |
| RNF-04 | Usabilidad | El vendedor debe completar una entrega en < 3 clicks |
| RNF-05 | Compatibilidad | Debe funcionar en Chrome, Firefox, Safari actuales |
| RNF-06 | Responsividad | Debe ser usable en tabletas (vendedores usan tablets en la van) |
| RNF-07 | Persistencia | Los datos deben sobrevivir recargas y reinicios |
| RNF-08 | Disponibilidad | El sistema debe funcionar offline para el vendedor (datos sincronizados al reconectar) |

---

## 10. Arquitectura Técnica

### 10.1 Stack v1.0

| Capa | Tecnología | Justificación |
|---|---|---|
| Framework | Next.js 14+ (App Router) | Renderizado híbrido, routing basado en carpetas |
| Estilos | Tailwind CSS | Velocidad de desarrollo, consistencia visual |
| Base de datos | SQLite (local) | Sin servidor, persistencia local, fácil migración |
| Estado global | Zustand | Gestión ligera del estado |
| Validación | Zod | Validación de esquemas en formularios |
| Autenticación | Custom (localStorage) | Sin dependencias externas en v1.0 |
| Mapas | Google Maps Embed | Visualización de rutas (v1.0 usa enlaces a Google Maps) |
| Offline | localStorage + SQLite | Datos en local para funcionamiento sin conexión |

### 10.2 Estructura de Carpetas

```
/
├── app/
│   ├── (auth)/
│   │   └── login/
│   │       └── page.tsx
│   ├── (admin)/
│   │   ├── dashboard/
│   │   ├── pedidos/
│   │   ├── productos/
│   │   ├── tiendas/
│   │   └── rutas/
│   ├── (vendedor)/
│   │   ├── mi-ruta/
│   │   └── inventario/
│   └── layout.tsx
├── components/
│   ├── orders/
│   ├── routes/
│   ├── stores/
│   ├── products/
│   └── ui/
├── lib/
│   ├── db/
│   │   ├── client.ts
│   │   ├── schema.ts
│   │   └── seed.ts
│   ├── actions/
│   │   ├── orders.ts
│   │   ├── routes.ts
│   │   ├── stores.ts
│   │   └── auth.ts
│   └── utils/
├── store/
│   └── useAppStore.ts
├── types/
│   └── index.ts
└── middleware.ts
```

---

## 11. Automatizaciones y Agentes

### 11.1 Automatizaciones Planificadas (v2.0+)

| Automatización | Descripción | Herramienta |
|---|---|---|
| **Pedidos por WhatsApp** | Un número de WhatsApp Business recibe mensajes de tiendas. Un agente IA (Antigravity) interpreta el mensaje, extrae productos y cantidades, y crea el pedido automáticamente en el sistema. | WhatsApp Business API + N8N + Antigravity |
| **Asignación automática a rutas** | Al crear un pedido, el sistema sugiere automáticamente el vendedor y fecha basado en la zona de la tienda y la carga de trabajo actual. | N8N + Reglas de negocio |
| **Optimización de rutas** | Al asignar pedidos a una ruta, un algoritmo ordena las paradas por proximidad geográfica para minimizar tiempo y distancia. | Google Maps API / OpenRouteService |
| **Alertas de pedidos sin asignar** | Si un pedido no tiene vendedor asignado 24h antes de la fecha de entrega, envía alerta al administrador. | N8N |
| **Recordatorio a tiendas** | Enviar mensaje de WhatsApp a la tienda el día anterior confirmando la visita y los productos del pedido. | N8N + WhatsApp API |
| **Sincronización de inventario** | Al finalizar la ruta, sincronizar automáticamente el inventario restante para el día siguiente. | N8N |
| **Reportes automáticos** | Generar reporte diario/semanal de ventas, entregas y rendimiento por vendedor, enviado por email al administrador. | N8N + Email |

### 11.2 Agentes IA (v3.0)

| Agente | Función | Plataforma |
|---|---|---|
| **Agente de Pedidos** | Recibe mensajes de WhatsApp, interpreta pedidos en lenguaje natural, confirma detalles con la tienda y crea el pedido en el sistema. | Antigravity / OpenClaw |
| **Agente de Rutas** | Optimiza rutas en tiempo real considerando tráfico, prioridad de entregas y capacidad de la van. | Antigravity + Google Maps |
| **Agente de Recomendación** | Sugiere productos a las tiendas basado en su historial de compras y temporada. | Antigravity |
| **Agente de Soporte** | Responde preguntas de tiendas sobre productos, precios y disponibilidad vía WhatsApp. | Antigravity |

### 11.3 Integraciones Futuras

| Integración | Propósito | Fase |
|---|---|---|
| **Supabase** | Base de datos en la nube, autenticación, realtime | v2.0 |
| **WhatsApp Business API** | Recepción automática de pedidos | v2.0 |
| **Google Maps API** | Optimización de rutas y visualización | v2.0 |
| **N8N** | Automatización de workflows | v2.0 |
| **Stripe / Redsys** | Pasarela de pagos | v3.0 |
| **Facturación electrónica** | Generación de facturas | v3.0 |

---

## 12. Criterios de Aceptación

### CA-01 — Login y Roles
```
DADO un administrador registrado
CUANDO introduce credenciales correctas
ENTONCES ve el dashboard general

DADO un vendedor registrado
CUANDO introduce credenciales correctas
ENTONCES ve su ruta del día

DADO un usuario no autenticado
CUANDO intenta acceder a /dashboard
ENTONCES es redirigido a /login
```

### CA-02 — Crear Pedido
```
DADO un administrador en /pedidos/nuevo
CUANDO selecciona una tienda, agrega productos y guarda
ENTONCES el pedido aparece en la lista de pedidos
Y el total se calcula correctamente
```

### CA-03 — Ruta del Vendedor
```
DADO un vendedor con ruta asignada para hoy
CUANDO accede a /mi-ruta
ENTONCES ve la lista ordenada de tiendas a visitar
Y cada tienda muestra los productos del pedido
```

### CA-04 — Marcar Entrega
```
DADO un vendedor en una parada de ruta
CUANDO marca "Entregado"
ENTONCES el estado del pedido cambia a "entregado"
Y el inventario de la van se descuenta
Y el progreso de la ruta se actualiza
```

### CA-05 — Inventario en Van
```
DADO un vendedor al inicio del día
CUANDO carga productos al inventario
ENTONCES el sistema registra las cantidades iniciales
Y al realizar entregas, descuenta automáticamente
```

---

## 13. Roadmap y Fases Futuras

### v1.0 — MVP Local (este documento)
- Gestión de pedidos manual
- Rutas básicas por zonas
- Control de entregas
- Inventario en van
- Dashboard administrador
- SQLite local

### v2.0 — Backend en la nube y automatizaciones
- Migración a Supabase (PostgreSQL)
- Supabase Auth con roles
- Integración WhatsApp Business API para pedidos automáticos
- Optimización de rutas con Google Maps
- N8N para automatizaciones
- App responsive para tabletas
- Despliegue en VPS

### v3.0 — Agentes IA y funcionalidades avanzadas
- Agente IA para pedidos por WhatsApp (Antigravity)
- Agente de recomendación de productos
- Reportes automáticos
- Pasarela de pagos
- Facturación electrónica
- App móvil nativa (PWA)

### v4.0 — Escalamiento
- Múltiples ciudades
- Múltiples vans y vendedores
- Analytics avanzado
- Integración con ERP
- API pública para integraciones

---

## 14. Supuestos y Restricciones

### Supuestos
- El entorno de desarrollo es macOS/Linux con Node.js 18+
- Los vendedores usan tabletas o smartphones con conexión a internet
- Las tiendas tienen WhatsApp para comunicación
- La operación actual es en Valencia ciudad

### Restricciones
- v1.0 no incluye pedidos automáticos por WhatsApp
- v1.0 no optimiza rutas geográficamente (solo por zonas)
- v1.0 no soporta múltiples vendedores en la misma ruta
- v1.0 no incluye sistema de facturación
- El rendimiento está optimizado para < 1,000 pedidos mensuales

---

## 15. Glosario

| Término | Definición |
|---|---|
| **Tienda Naturista** | Cliente de Vida Natural, establecimiento que vende productos naturales |
| **Pedido** | Solicitud de productos realizada por una tienda |
| **Ruta** | Conjunto de paradas (tiendas) que un vendedor debe visitar en un día |
| **Parada** | Cada tienda incluida en una ruta con su pedido correspondiente |
| **Zona** | Área geográfica de Valencia donde se agrupan tiendas para rutas |
| **Entrega** | Acción de dejar los productos pedidos en la tienda |
| **Inventario en Van** | Productos que el vendedor transporta en su vehículo |
| **Pipeline** | En este contexto, el flujo de pedidos desde recepción hasta entrega |
| **WhatsApp Business API** | API oficial de Meta para automatizar mensajes de WhatsApp |
| **N8N** | Plataforma de automatización de workflows |
| **Antigravity** | Plataforma de agentes IA para automatización inteligente |
| **Supabase** | Plataforma BaaS basada en PostgreSQL |
| **VPS** | Servidor privado virtual para despliegue |

---

*Documento preparado para revisión. Versión 1.0 sujeta a cambios tras validación con el equipo de Vida Natural.*
