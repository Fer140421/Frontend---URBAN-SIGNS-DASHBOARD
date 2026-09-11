# Urban Signs — panel administrativo

Aplicación Angular 18 para la operación interna de Urban Signs. Consume la API Spring Boot de `../backend_urbansigns` y ofrece módulos para dashboard, usuarios, roles y permisos, clientes, proveedores, materiales, inventario, cotizaciones, pedidos, trabajos, órdenes de impresión y facturación.

## Requisitos

- Node.js 20 LTS o superior.
- npm.
- API Urban Signs ejecutándose y accesible desde el navegador.

## Instalación y ejecución local

Desde esta carpeta:

```bash
npm ci
npm start
```

Abre <http://localhost:4200>. La configuración de desarrollo usa la API `http://localhost:8080` y el WebSocket `http://localhost:8080/ws`. Si la API está en otro host, modifica `src/environments/environment.development.ts`; para producción configura también `src/environments/environment.ts`.

## Estructura principal

```text
src/
├── app/components/       # páginas y módulos de negocio
├── app/core/             # servicios, guards, interceptores y WebSocket
├── app/shared/           # componentes y directivas reutilizables
└── environments/         # URL de API por ambiente
```

## Build, pruebas y SSR

```bash
npm run build
npm test -- --watch=false --browsers=ChromeHeadless
npm run serve:ssr:urban_sings
```

El build queda en `dist/urban_sings`. El servidor SSR requiere ejecutar primero `npm run build`.

## Despliegue

El contenido de `dist/urban_sings/browser` puede publicarse en un hosting estático como GitHub Pages. El backend y PostgreSQL deben desplegarse por separado. Si se usa SSR, despliega el servidor Node generado en `dist/urban_sings/server`.

Configura la URL HTTPS de la API, el origen permitido en `CORS_ALLOWED_ORIGINS` y cookies seguras antes de publicar.

## Publicación segura

No agregues `node_modules/`, `dist/`, `.angular/`, archivos `.env`, tokens ni URLs con credenciales. Antes de hacer push:

```bash
git status --short
git diff --check
```

Activa Secret scanning y Push protection en GitHub. Los valores de producción deben configurarse como secretos del proveedor de despliegue.
