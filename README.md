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

- **Flutter:** una única base de código para Android y Windows.
- **Firebase Authentication:** autenticación de usuarios.
- **Cloud Firestore:** almacenamiento central y sincronización offline.
- **Git y GitHub:** control de versiones y seguimiento del desarrollo.

## Etapas de desarrollo

Cada etapa se realizará en un cambio pequeño y verificable para conservar un
historial claro en GitHub:

1. Documentar alcance y plan del proyecto.
2. Crear la estructura inicial de Flutter.
3. Definir el modelo de datos y configurar Firebase.
4. Implementar autenticación y roles.
5. Implementar la gestión de clientes.
6. Implementar el pipeline de ventas.
7. Verificar el funcionamiento offline y la sincronización.
8. Implementar inventario y descuento de stock.
9. Crear el dashboard de métricas.
10. Ejecutar pruebas y generar compilaciones para Android y Windows.

## Estado

Proyecto en etapa inicial: alcance y hoja de ruta definidos.
