# Historias de mantenimiento de ReviewLab

Actividad 4 de Mantenimiento de software. Plan definido el 29 de noviembre de 2026 sobre la versión base 4689799.

El proyecto ya implementa registro, autenticación, creación, listado y detalle de proyectos. Las cinco historias siguientes amplían esos recorridos con criterios correctivos y perfectivos. Sus criterios se registran antes de aplicar los cambios de esta actividad.

## HU01 Registrar una cuenta con datos válidos

Como creador, quiero registrar mi nombre y correo dentro de los límites del sistema para obtener una cuenta o una explicación del dato que debo corregir.

- Aceptar nombre no vacío de hasta 255 caracteres, correo válido de hasta 255 y contraseña de al menos seis.
- Rechazar nombre vacío después de quitar espacios y campos que superen los límites con HTTP 400.
- Registrar cuenta válida con HTTP 201 y rechazar un correo ya registrado con HTTP 409.
- Mantener el almacenamiento de la contraseña mediante bcrypt.
- Rama prevista man-a4/hu01-registro. Mantenimiento correctivo.
- Archivos previstos backend/src/routes/auth.routes.js y frontend/src/pages/RegisterPage.jsx, dentro de ReviewLab/ReviewLab-Deploy.

## HU02 Recuperar una sesión inválida

Como usuario, quiero que una sesión vencida o dañada me permita volver a iniciar sesión para continuar usando las funciones protegidas.

- Mantener el inicio de sesión válido y su token.
- Una cadena dañada en el usuario guardado no debe bloquear la interfaz.
- Un token malformado o vencido debe invalidar la sesión local de manera coherente.
- Mantener el rechazo de credenciales incorrectas por la API con HTTP 401.
- Rama prevista man-a4/hu02-sesion. Mantenimiento correctivo.
- Archivo previsto frontend/src/services/authService.js.

## HU03 Publicar un proyecto válido

Como creador autenticado, quiero publicar un proyecto con título, descripción e imagen válidos para compartirlo sin errores de persistencia.

- Crear un proyecto válido con HTTP 201.
- Requerir autenticación y rechazar título o descripción vacíos con HTTP 400.
- Validar título de hasta 255 caracteres, categoría de hasta 100 y URL de hasta 500.
- Permitir imagen vacía o una URL HTTP o HTTPS. Rechazar protocolos ajenos a imágenes web.
- Rama prevista man-a4/hu03-publicacion. Mantenimiento correctivo.
- Archivos previstos backend/src/routes/project.routes.js y frontend/src/pages/CreateProjectPage.jsx.

## HU04 Confirmar la publicación en el catálogo

Como creador, quiero ver una confirmación al regresar al catálogo después de publicar para saber que mi proyecto se guardó.

- Mantener el listado público de proyectos.
- Mostrar el mensaje que el formulario ya envía mediante el estado de navegación.
- Presentar la confirmación con una región de estado accesible.
- Mantener el listado vacío y el manejo de errores.
- Rama prevista man-a4/hu04-catalogo. Mantenimiento perfectivo.
- Archivo previsto frontend/src/pages/ProjectsPage.jsx.

## HU05 Consultar un detalle con identificador válido

Como visitante, quiero recibir el detalle de un proyecto o una respuesta clara cuando la dirección sea inválida para recuperar mi navegación.

- Responder HTTP 200 y datos del proyecto para un identificador existente.
- Responder HTTP 404 para un entero positivo sin proyecto.
- Rechazar identificadores no enteros, negativos o fuera del rango de PostgreSQL INTEGER con HTTP 400 antes de consultar la base de datos.
- Rama prevista man-a4/hu05-detalle. Mantenimiento correctivo.
- Archivo previsto backend/src/routes/project.routes.js.

## Trazabilidad

Los commits de implementación usarán HU01 a HU05 en el mensaje. El informe final y RESULTADOS.md relacionarán cada historia con el commit y la comprobación ejecutada.

## Autoría de esta intervención

Santiago Duque Mora. Se conserva en Git el historial del proyecto previo y sus contribuciones. Esta actividad registra los cambios nuevos con su autor real.
