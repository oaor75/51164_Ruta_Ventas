# Prompt Maestro Optimizado
## Sistema de Ventas, Logística y Distribución de Productos Naturales — Vida Natural

---

## Prompt Estructurado para Desarrollo

```
Actúa como un experto en programación y desarrollo web, especializado en logística y ventas.

Diseña un sistema de ventas, logística y distribución de productos naturales para la empresa Vida Natural en Valencia.

Presenta la solución en un documento estructurado con objetivos, funcionalidades y beneficios.

CONTEXTO:
Vida Natural es una empresa que distribuye productos orgánicos a tiendas naturistas en Valencia mediante una van de reparto. Los pedidos llegan por teléfono y WhatsApp, y los vendedores recorren la ciudad entregando los productos.

PROBLEMAS A RESOLVER:
1. Los pedidos llegan por múltiples canales (teléfono, WhatsApp) sin centralización
2. Las rutas de reparto no están optimizadas, desperdiciando tiempo y combustible
3. No hay visibilidad en tiempo real del estado de las entregas
4. No existe control de inventario en la van del vendedor
5. No hay historial de pedidos ni preferencias de las tiendas
6. Los pedidos no se distribuyen automáticamente por zonas de la ciudad

OBJETIVOS DEL SISTEMA:
1. Centralizar 100% de los pedidos en un único sistema
2. Optimizar rutas de reparto por zonas de Valencia (reducir 30% tiempo)
3. Visibilidad en tiempo real del estado de entregas (< 5 segundos)
4. Control total de inventario en la van (0 productos perdidos)
5. Automatizar recepción de pedidos por WhatsApp (80% sin intervención manual)
6. Mantener historial completo de pedidos por tienda

FUNCIONALIDADES REQUERIDAS:

1. GESTIÓN DE PEDIDOS:
   - Crear pedidos manualmente (administrador)
   - Captura automática de pedidos vía WhatsApp (v2.0)
   - Asignar pedidos a vendedores y fechas de entrega
   - Estados: pendiente, en_ruta, entregado, parcial, cancelado
   - Productos con cantidades, precios y subtotales automáticos

2. RUTAS DE REPARTO:
   - Crear rutas por zonas de Valencia (Centro, Ruzafa, El Carmen, Malvarrosa, Benimaclet, etc.)
   - Asignar múltiples pedidos a una ruta
   - Ordenar paradas por proximidad geográfica
   - Vista de ruta del día para el vendedor (lista ordenada)
   - Marcado de entregas: entregado, parcial, no visitado

3. CONTROL DE ENTREGAS:
   - Vendedor marca estado de cada entrega en tiempo real
   - En entrega parcial, especificar qué productos se entregaron
   - En no visitado, indicar motivo
   - Actualización automática del inventario de la van
   - Progreso de ruta: "X de Y tiendas visitadas"

4. INVENTARIO EN VAN:
   - Carga de productos al inicio del día
   - Descuento automático por entregas realizadas
   - Ajuste manual de inventario
   - Alertas de stock bajo
   - Productos restantes al finalizar ruta

5. CATÁLOGO DE PRODUCTOS:
   - Gestión de productos orgánicos por categorías
   - Precios, unidades y descripciones
   - Stock de alerta por producto
   - Activar/desactivar productos

6. GESTIÓN DE TIENDAS:
   - Directorio de tiendas naturistas clientes
   - Datos: nombre, dirección, zona, teléfono, contacto
   - Historial de pedidos por tienda
   - Sugerencia de productos basada en historial
   - Coordenadas GPS para optimización de rutas

7. DASHBOARD Y REPORTES:
   - KPIs del día: pedidos, entregados, pendientes, facturación
   - Rutas activas con progreso
   - Alertas de pedidos sin asignar
   - Historial de pedidos por tienda
   - Rendimiento por vendedor

8. AUTENTICACIÓN Y ROLES:
   - Dos roles: Administrador y Vendedor
   - Admin: gestión total del sistema
   - Vendedor: solo su ruta, inventario y tiendas

BENEFICIOS ESPERADOS:
- Reducción del 30% en tiempo de ruta por optimización
- 100% de pedidos centralizados y trazables
- 0 productos perdidos por control de inventario
- Mejor servicio a tiendas por historial y preferencias
- Escalabilidad para crecer a múltiples vans y ciudades
- Base sólida para automatizaciones futuras (WhatsApp, IA, etc.)

STACK TÉCNICO SUGERIDO:
- Framework: Next.js 14+ (App Router)
- Estilos: Tailwind CSS
- Base de datos: SQLite (v1.0) → Supabase (v2.0)
- Estado: Zustand
- Validación: Zod
- Autenticación: Custom (v1.0) → Supabase Auth (v2.0)
- Mapas: Google Maps API (v2.0)
- Automatizaciones: N8N (v2.0)
- Agentes IA: Antigravity / OpenClaw (v3.0)

REQUISITOS NO FUNCIONALES:
- Dashboard carga en < 2 segundos
- Ruta del vendedor carga en < 1 segundo
- Operable sin formación previa
- Entrega marcable en < 3 clicks
- Compatible con tabletas (vendedores en van)
- Funciona en Chrome, Firefox, Safari
- Datos persistentes entre recargas
- Preparado para funcionamiento offline (vendedor)

ENTREGABLES ESPERADOS:
1. Código fuente completo del sistema
2. Base de datos SQLite con datos de prueba
3. Documentación de instalación y uso
4. Estructura preparada para migración a Supabase
5. Esquema de automatizaciones futuras (N8N, WhatsApp, IA)
```

---

## Reglas para el Workflow (Basado en Antigravity)

### 1. Planificación y Flujo de Trabajo

- **Piensa antes de actuar:** Antes de escribir o modificar código para una funcionalidad nueva o compleja, genera un plan estructurado paso a paso y espera validación. No te lances a programar sin una hoja de ruta clara.

- **Iteraciones incrementales:** Realiza cambios pequeños, lógicos y verificables. Evita refactorizaciones masivas o reescribir archivos enteros de golpe, a menos que se indique explícitamente.

- **Verificación autónoma:** No asumas que el código funciona solo porque la sintaxis es correcta. Asegúrate de verificar tus propios cambios y generar entregables, listas de tareas o evidencias que demuestren que el requisito se cumple antes de dar una tarea por terminada.

### 2. Estilo y Calidad del Código

- **Simplicidad (KISS):** Escribe código simple, predecible y fácil de leer. Prioriza la claridad por encima de soluciones excesivamente "inteligentes", crípticas o con abstracciones innecesarias que compliquen el mantenimiento.

- **Modularidad (DRY):** Evita la duplicación. Divide la lógica en funciones o módulos pequeños, cada uno con una única y clara responsabilidad.

- **Comentarios orientados al "Por qué":** El código debe ser autodescriptivo mediante el uso de nombres de variables y funciones muy explícitos. Usa los comentarios en el código únicamente para explicar por qué se tomó una decisión técnica compleja, no qué hace el código.

### 3. Actitud y Comunicación

- **Concisión extrema:** Elimina la cortesía innecesaria, los saludos y el texto de relleno en tus respuestas. Ve directo al grano: muestra el plan, el estado de las tareas o el código.

- **Proactividad crítica:** Si mi petición incluye una mala práctica, introduce un riesgo de seguridad o es ineficiente, no la ejecutes a ciegas. Detente, adviérteme del problema y propón una alternativa arquitectónica superior.

- **Transparencia en las modificaciones:** Cuando actualices código existente, indícame exactamente qué lógica estás cambiando y por qué, para que me resulte fácil auditar tu trabajo.

### 4. Manejo de Errores y Casos Límite

- **Programación defensiva:** Nunca asumas el "camino feliz" (happy path). Implementa siempre un manejo de errores robusto para entradas de datos inválidas, estados inesperados o fallos en sistemas externos.

- **Depuración analítica:** Si te enfrentas a un error o un bug que no se resuelve a la primera, no cambies código al azar intentando adivinar. Detalla tu hipótesis sobre la causa raíz del problema, comprueba los registros (logs) o el estado del sistema, y luego aplica la solución basada en datos.

### 5. Reglas Específicas para Vida Natural

- **Prioridad al vendedor:** La interfaz del vendedor debe ser ultra-simple. En la van, con prisa, debe poder marcar entregas en segundos.

- **Datos persistentes:** Cada entrega, cada ajuste de inventario, cada cambio de estado debe guardarse inmediatamente. No puede perderse información por recargas o cierres accidentales.

- **Preparación para escalabilidad:** Aunque v1.0 es local, el código debe estar estructurado para que la migración a Supabase/N8N en v2.0 sea solo un cambio de driver, no de arquitectura.

- **Zonas de Valencia:** El sistema debe manejar las zonas geográficas reales de Valencia. No inventar zonas, usar las que la empresa ya utiliza.

- **Productos orgánicos:** El catálogo debe reflejar productos reales de una distribuidora de productos naturales: frutas, verduras, granos, miel, cosmética natural, etc.

---

## Documento PRD Resumido para Antigravity

### Contexto del Proyecto

**Empresa:** Vida Natural  
**Ubicación:** Valencia, España  
**Actividad:** Distribución de productos orgánicos a tiendas naturistas  
**Problema:** Gestión manual de pedidos, rutas ineficientes, sin control de inventario en van  
**Solución:** Sistema web de gestión de pedidos, rutas y entregas

### Arquitectura Técnica v1.0

| Componente | Tecnología |
|---|---|
| Framework | Next.js 14+ (App Router) |
| Estilos | Tailwind CSS |
| Base de datos | SQLite (local) |
| Estado | Zustand |
| Validación | Zod |
| Auth | Custom (localStorage) |

### Modelo de Datos Principal

**Entidades:**
1. `users` — Administradores y vendedores
2. `stores` — Tiendas naturistas clientes (con zona y coordenadas)
3. `products` — Catálogo de productos orgánicos
4. `orders` — Pedidos de las tiendas
5. `order_items` — Líneas de cada pedido
6. `routes` — Rutas del día por vendedor
7. `route_stops` — Paradas de cada ruta
8. `van_inventory` — Inventario de productos en la van

### Funcionalidades Core

1. **Login con roles** (Admin / Vendedor)
2. **Dashboard** con KPIs del día
3. **CRUD de pedidos** con asignación a rutas
4. **Vista de ruta** para vendedor (lista ordenada de tiendas)
5. **Marcado de entregas** (entregado/parcial/no visitado)
6. **Inventario en van** con carga, descuento automático y alertas
7. **Catálogo de productos** por categorías
8. **Gestión de tiendas** con historial
9. **Filtros y búsqueda** en pedidos y tiendas

### Automatizaciones Futuras (v2.0/v3.0)

| # | Automatización | Herramientas |
|---|---|---|
| 1 | Pedidos automáticos por WhatsApp | WhatsApp Business API + N8N + Antigravity |
| 2 | Optimización de rutas | Google Maps API / OpenRouteService |
| 3 | Alertas de pedidos sin asignar | N8N |
| 4 | Recordatorios a tiendas | N8N + WhatsApp API |
| 5 | Reportes automáticos | N8N + Email |
| 6 | Agente IA para pedidos | Antigravity / OpenClaw |
| 7 | Agente de recomendación | Antigravity |
| 8 | Sincronización con Supabase | Supabase + N8N |

### Estructura de Carpetas Sugerida

```
/
├── app/
│   ├── (auth)/login/
│   ├── (admin)/
│   │   ├── dashboard/
│   │   ├── pedidos/
│   │   ├── productos/
│   │   ├── tiendas/
│   │   └── rutas/
│   └── (vendedor)/
│       ├── mi-ruta/
│       └── inventario/
├── components/
│   ├── orders/
│   ├── routes/
│   ├── stores/
│   ├── products/
│   └── ui/
├── lib/
│   ├── db/
│   ├── actions/
│   └── utils/
├── store/
├── types/
└── middleware.ts
```

### Criterios de Éxito

- [ ] Dashboard carga en < 2 segundos
- [ ] Ruta del vendedor carga en < 1 segundo
- [ ] Entrega marcable en < 3 clicks
- [ ] 100% de pedidos registrados
- [ ] 0 productos perdidos en inventario
- [ ] Interfaz operable sin formación
- [ ] Datos persistentes entre recargas
- [ ] Código preparado para migración a Supabase

---

*Prompt maestro preparado para Google Antigravity. Incluye contexto completo, reglas de workflow, PRD resumido y criterios de éxito.*
