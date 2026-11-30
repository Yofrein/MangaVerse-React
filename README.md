# MangaVerse

Tienda de manga creada con React y Vite. El proyecto es una SPA: las vistas se muestran mediante React Router y consume la API del backend para autenticación, perfil, catálogo, productos y pedidos.

## Requisitos

- Node.js y npm

## Ejecutar el proyecto

Configura la URL del backend en `.env.local` si no está disponible en `http://localhost:8089/api`:

```env
VITE_API_URL=http://localhost:8089/api
```

Después inicia Vite:

```bash
npm install
npm run dev
```

El backend debe estar iniciado y configurado para aceptar el origen de Vite.

## Ejecutar pruebas

```bash
npm run test
```

## Ejecutar prueba unitaria

```bash
npx vitest run "nombre.test.jsx"
```

## Ejecutar coverage

```bash
npm run coverage
```

Otros comandos disponibles:

```bash
npm test -- --run
npm run lint
npm run build
npm run preview
```

## Estructura principal

- `src/main.jsx`: inicia React, React Router, Bootstrap y los estilos globales.
- `src/App.jsx`: define las rutas, el encabezado, el banner y el pie de página.
- `src/pages/`: una página por vista (catálogo, carrito, cuenta, administración, entre otras).
- `src/componentes/`: piezas reutilizables de la interfaz.
- `src/data/`: catálogo inicial y funciones sencillas para guardar/leer datos del navegador.
- `src/css/`: estilos del sitio, organizados por sección.
- `src/test/`: pruebas de componentes y flujos básicos.
- `public/img/`: imágenes usadas por las páginas.

## Integración con el backend

- El registro y el inicio de sesión usan `/auth/register` y `/auth/login`. El token se conserva para enviar solicitudes protegidas.
- Las rutas privadas verifican el usuario y el rol con `/auth/me`; el rol almacenado localmente se actualiza con el del servidor.
- Los datos del perfil se consultan y actualizan con `/auth/me`; el cambio de contraseña usa `/auth/change-password`.
- El catálogo consulta `/productos`. El panel de productos usa la API para crear, editar y eliminar.
- El checkout requiere sesión e identifica cada producto por su ID; el backend valida el stock, los precios y crea el pedido.
- Los cupones se administran en `/cupones`; el carrito los valida con la API y el backend vuelve a calcular el descuento al registrar el pedido.
- Clientes, dashboard y pedidos de administración consultan la API. El estado de un pedido se actualiza en el servidor.
- Las solicitudes protegidas renuevan el JWT antes de su vencimiento, mientras la sesión siga vigente.

## Funcionalidades que aún usan datos locales

El carrito se guarda temporalmente en `localStorage`. El pago es una simulación con tarjeta de prueba; no procesa pagos reales ni almacena datos de tarjetas. Los precios finales, descuentos y stock del pedido los determina el backend. La gestión de usuarios administrativos solo permite editar datos de perfil y no permite cambiar alias o rol; las cuentas con pedidos no se pueden eliminar.

Para cerrar sesión se elimina el token del navegador. Para limpiar el carrito y otros datos locales de prueba, borra el almacenamiento del sitio desde las herramientas del navegador.
