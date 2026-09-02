# CRM Multiplataforma

Sistema de gestión comercial para centralizar clientes, oportunidades de venta,
inventario y métricas del equipo. La aplicación estará disponible para Android y
Windows y permitirá continuar trabajando sin conexión desde dispositivos móviles.

## Objetivo del MVP

Permitir que un vendedor registre clientes y actualice el estado de sus ventas,
incluso sin Internet. Cuando recupere la conexión, los cambios se sincronizarán con
una base de datos central para que la gerencia pueda consultar los resultados.

## Funcionalidades principales

- Inicio de sesión con roles de vendedor y gerente.
- Alta, consulta, edición y eliminación de clientes.
- Seguimiento de oportunidades: contacto, negociación, ganada o perdida.
- Catálogo de productos y control básico de stock.
- Panel con ventas ganadas por vendedor y por equipo.
- Persistencia local y sincronización de datos en Android.

Quedan fuera del MVP la facturación electrónica, las pasarelas de pago, las
integraciones con redes sociales y la gestión de envíos.

## Tecnologías

- **HTML:** estructura de las pantallas.
- **CSS:** diseño adaptable a computadoras y tablets.
- **JavaScript:** comportamiento y validaciones de la interfaz.
- **C++:** reglas de negocio, procesamiento y backend del sistema.
- **PWA:** instalación y funcionamiento sin conexión.
- **Firebase:** autenticación, datos centrales y sincronización.
- **Git y GitHub:** control de versiones y seguimiento del desarrollo.

## Etapas de desarrollo

Cada etapa se realizará en un cambio pequeño y verificable para conservar un
historial claro en GitHub:

1. Documentar alcance y plan del proyecto.
2. Crear la estructura inicial con C++, HTML, CSS y JavaScript.
3. Convertir la aplicación en PWA y configurar el modo offline.
4. Implementar autenticación y roles.
5. Implementar la gestión de clientes.
6. Implementar el pipeline de ventas.
7. Verificar el funcionamiento offline y la sincronización.
8. Implementar inventario y descuento de stock.
9. Crear el dashboard de métricas.
10. Ejecutar pruebas y generar compilaciones para Android y Windows.

## Estructura del proyecto

```text
backend/     Código C++ y configuración de CMake.
frontend/    Interfaz HTML, estilos CSS, JavaScript y archivos PWA.
```

La carpeta `frontend` debe utilizarse como raíz al iniciar el servidor web para
que el modo offline abarque toda la aplicación.

## Backend web

El backend publica la aplicación completa en `http://127.0.0.1:8080`. La ruta
principal muestra el frontend y las rutas que comienzan con `/api` corresponden a
la API:

- `GET /api/health`: comprueba el estado del servidor.
- `POST /api/auth/login`: valida las credenciales de demostración.
- `GET /api/clients`: lista los clientes.
- `GET /api/clients/{id}`: consulta un cliente.
- `POST /api/clients`: crea un cliente.
- `PUT /api/clients/{id}`: actualiza un cliente.
- `DELETE /api/clients/{id}`: elimina un cliente.

El ejecutable inicia el servidor web de forma predeterminada. Para utilizar el
menú anterior de terminal se puede ejecutar `crm_backend --console`.

### Usuarios de demostración

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Vendedor | `vendedor@empresa.com` | `vendedor123` |
| Gerente | `gerente@empresa.com` | `gerente123` |
| Administrador | `admin@empresa.com` | `admin123` |

Estas cuentas son temporales y se utilizan solamente durante el desarrollo local.

## Funcionamiento offline

El frontend conserva los clientes en IndexedDB. Cuando no hay conexión permite
registrar y eliminar clientes localmente, guarda esas operaciones en una cola y las
envía al backend al recuperar Internet. La interfaz y sus recursos esenciales se
almacenan mediante el service worker de la PWA.

Este mecanismo debe validarse nuevamente dentro de los paquetes finales de Windows
y Android antes de publicar una versión estable.

## Empaquetado de aplicaciones

- **Android:** Capacitor genera el proyecto nativo a partir de `frontend/`.
- **Windows:** Electron abre el CRM como una aplicación de escritorio.

Ambos requieren Node.js LTS. Android requiere además Android Studio y su SDK. Los
comandos iniciales son `npm install`, `npm run android:add`, `npm run android:sync`
y `npm run desktop:start`.

El cliente de Windows usa `http://127.0.0.1:8080` de forma predeterminada. La URL
puede cambiarse mediante la variable `CRM_SERVER_URL`. La dirección del servidor
central para Android se ingresa en la pantalla de login.

Para probar Android en la misma red local, el backend debe iniciarse con
`crm_backend --host 0.0.0.0`. En el teléfono se debe ingresar la IP de la computadora,
por ejemplo `http://192.168.1.20:8080`. El firewall debe permitir el puerto 8080.

### Artefactos de prueba

Las compilaciones locales se generan en `dist/`, que no se versiona:

- `dist/android/CRM-Multiplataforma-debug.apk`: APK de depuración firmado
  automáticamente, para pruebas en Android 7.0 o posterior.
- `dist/windows/CRM-Multiplataforma-windows-x64.zip`: aplicación portable para
  Windows x64, con el backend C++ incluido.

El APK de depuración no debe publicarse en una tienda. El paquete Windows debe
descomprimirse completo antes de ejecutar `CRM-Multiplataforma.exe`.

Con un compilador MinGW disponible, `npm run desktop:build:windows` recompila el
backend C++ y genera el cliente de Windows. Se puede seleccionar otro compilador con
la variable `WINDOWS_CXX`.

## Estado

Proyecto en etapa inicial: alcance y hoja de ruta definidos.
