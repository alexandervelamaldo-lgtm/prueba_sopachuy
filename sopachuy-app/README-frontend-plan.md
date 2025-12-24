# Sopachuy — Frontend Architecture & Starter UI

Este documento describe la arquitectura propuesta, el stack recomendado, el diseño visual, flujo de pantallas y la estructura del código ya preparada en el repo para iniciar el desarrollo del sistema de punto de venta / comandería para la churrasquería "Sopachuy".

## Resumen

Sopachuy es una SPA web optimizada para tablets/desktop que permite: gestión del menú (productos), creación de pedidos con comanda imprimible, vista de pedidos activos, historial y configuración. El frontend ya incluye un starter UI con layout, dashboard, gestor de menú y gestión de pedidos que funciona con una API o con `localStorage` como fallback.

## Stack recomendado

- Plataforma: Web (PWA-ready) — ideal para tablets y kioscos.
- Framework: React + TypeScript (ya presente).
- Bundler / Dev: Vite (ya configurado).
- Styling: Tailwind CSS (ya integrado).
- Persistencia: REST API (backend existente) + `localStorage` fallback (implementado en servicios).
- Impresión: ventana emergente con HTML imprimible para comandas (simple y compatible con impresoras térmicas y browsers).

Opcional:
- Auth: JWT + roles (mozo, cajero, admin).
- Reports: export CSV / PDF (backend) o resumen cliente.

## Arquitectura propuesta (frontend)

- `src/services/*`: capa que habla con la API; ya implementada `menuService` y `orderService` con fallback a `localStorage`.
- `src/hooks/*`: hooks reutilizables (`useProducts`, `useOrders`).
- `src/components/*`: componentes UI (cards, chart, header, sidebar, forms).
- `src/pages/*`: vistas / rutas (Dashboard, MenuManagement, OrderManagement, ActiveOrders, OrderHistory, Settings, Login).
- `src/utils/*`: helpers (impresión, formateo).
- `src/styles/*`: Tailwind + print.css. Se agregó `.stylelintrc.json` y ajustes de VS Code para evitar warnings.

## Diseño visual sugerido

- Estilo: minimal, alto contraste (rojo/negro) inspirado en una parrilla.
- Tipografía: `Inter` para UI, `Playfair Display` para títulos (ya referenciadas).
- Tamaño y espaciado: botones grandes y espacios amplios para interacción táctil.
- Colores base: rojo principal (`#ef4444`), grises suaves, fondo claro.

Componentes visuales clave:
- `Header` — barra superior con búsqueda y avatar
- `Sidebar` — navegación principal (Menú, Pedidos, Activos, Historial, Reportes)
- `StatCard` — métricas del dashboard
- `SalesChart` — sparkline/mini-chart
- `ProductCard`, `ProductForm` — CRUD de productos
- `OrderForm` — construir pedidos con selección rápida de productos
- `Printable comanda` — HTML optimizado para impresión

## Flujo de pantallas

1. Login (opcional) — redirige a Dashboard.
2. Dashboard — métricas, ventas, pedidos recientes.
3. Menú — listar, crear, editar, borrar productos.
4. Nuevo Pedido — seleccionar productos, ajustar cantidades, agregar notas, crear pedido e imprimir comanda.
5. Pedidos Activos — lista con filtros por estado; marcar como preparando / listo / entregado.
6. Historial — historial de pedidos con búsqueda y export.
7. Configuración — gestión de usuarios, ajustes de impresora y local.

## Funcionalidad implementada en el starter

- Layout con `Header` y `Sidebar` integrado en `src/App.tsx`.
- `Dashboard` con `StatCard`, `SalesChart` y `RecentOrders`.
- `MenuManagement` con `ProductForm` y `ProductCard` (CRUD), usando `menuService`.
- `OrderManagement` para crear pedidos; usa `orderService` con fallback a `localStorage`.
- Helper `printOrder` en `src/utils/printers.ts` que genera una comanda imprimible y abre la ventana de impresión.

## Archivos nuevos y modificados importantes

- `src/components/navigation/Header.tsx` — header top bar
- `src/components/ui/*` — `StatCard`, `SalesChart`, `RecentOrders`
- `src/utils/printers.ts` — helper de impresión de comandas
- Modificado `src/pages/OrderManagement.tsx` para invocar la impresión tras crear pedido
- Ajustes en `vite.config.*`, `tsconfig.json`, `src/vite-env.d.ts` y `.stylelintrc.json` para un entorno dev más estable.

## Cómo ejecutar (desarrollo)

1. Instala dependencias (desde PowerShell en Windows):
```
npm.cmd install
```
2. Arranca backend (si existe) en otra terminal:
```
cd backend
npm.cmd install
npm.cmd run dev
```
3. Arranca frontend (desde la raíz):
```
npm.cmd run dev
```
4. Abre en la tablet/PC: `http://127.0.0.1:5173/`.

Si no tienes backend, los servicios usan `localStorage` como fallback para probar la UI.

## Roadmap sugerido (fases)

1. MVP (esta base): menú CRUD, crear pedidos, imprimir comanda, dashboard básico.
2. Roles y auth: login, roles (mozo, cajero), rutas protegidas.
3. Pedidos en tiempo real: WebSocket para notificaciones de cocina.
4. Reportes: venta por día, export CSV/PDF.
5. Integración impresora térmica: soporte ESC/POS o driver del sistema.

## Recomendaciones de hardware / despliegue

- Ejecutar en tablet con Chromium (modo kiosco) o usar PWA para añadir a pantalla de inicio.
- Backend simple Node.js (ya en `backend/`), desplegar en un servidor local en la misma red para accesibilidad desde tablets.

## Próximos pasos que puedo hacer ahora

- Añadir `ActiveOrders` y `OrderHistory` pages con filtros y persistencia.
- Mejorar `Sidebar` con íconos y estado activo.
- Añadir gestión básica de usuarios (UI + localStorage) y protección de rutas.
- Integrar charts reales (Chart.js) para reportes.

Dime cuál de los siguientes quieres que implemente ahora (puedo aplicar los cambios):

1. Añadir `ActiveOrders` y `OrderHistory` (útiles para cocina y caja).
2. Mejorar `Sidebar` y navegación (mejor UX táctil).
3. Implementar login/roles básico en frontend.

---
Archivo generado automáticamente por el asistente. Si quieres que genere un README.md principal en la raíz con instrucciones de despliegue, dilo y lo creo.
