# Resultados de la intervención

29 de noviembre de 2026. Responsable de la intervención, Santiago Duque Mora.

## Entorno comprobado

API local con PostgreSQL 17.5 y cliente React/Vite. Los datos utilizados son de prueba. Las pruebas API crean un esquema independiente y lo eliminan al terminar. Las capturas de la interfaz se tomaron recorriendo el cliente conectado a una base PostgreSQL exclusiva de la actividad.

## Resultados

- 29 casos funcionales de la API aprobados. node:test también cuenta el contenedor y reporta 30 de 30.
- 10 pruebas de sesión del cliente aprobadas.
- Compilación de producción del cliente aprobada, con 98 módulos transformados.
- Recorrido visual comprobado de registro, ingreso, catálogo vacío, publicación, confirmación, detalle, dirección inválida y bloqueo de publicación después de cerrar sesión.

Las salidas completas están en Pruebas_API.txt, Pruebas_sesion.txt y Compilacion_cliente.txt.

## Trazabilidad de implementación

| Historia | Rama de funcionalidad | Commit |
| --- | --- | --- |
| HU01 | man-a4/hu01-registro | f2c2c56720538e4d610d481205c913082ccd0e56 |
| HU02 | man-a4/hu02-sesion | 9c8376ed21038c2bf2512e2e602d76d2bab2e961 |
| HU03 | man-a4/hu03-publicacion | c46e380a7b9834ba1b85aac86d70fa2de9e64a0f |
| HU04 | man-a4/hu04-catalogo | 4552f97f6f5895d5fbbdb6672c0f05ecf2a2a7a4 |
| HU05 | man-a4/hu05-detalle | ef8693607338fea548d2dd113785ab22dbbe51ad |

## Repetir las pruebas

Backend. Definir TEST_DATABASE_URL con una base de pruebas PostgreSQL y JWT_SECRET con una clave local de prueba. Ejecutar npm ci y npm test dentro de ReviewLab/ReviewLab-Deploy/backend.

Cliente. Ejecutar npm ci, npm test y npm run build dentro de ReviewLab/ReviewLab-Deploy/frontend.

Los archivos .env permanecen fuera del control de versiones. La intervención conserva los ejemplos de configuración.

## Alcance de la colaboración

Los commits históricos de Dumo04 y Y3CM acreditan trabajo previo sobre ReviewLab. Los nuevos cambios de MAN-A4 fueron preparados para la entrega individual de Santiago Duque Mora. Los créditos previos permanecen en el repositorio.

## Uso de asistencia de inteligencia artificial

Se utilizó Codex para apoyar la inspección del código, la preparación de cambios, las pruebas, las capturas y la redacción. Los commits y resultados enlazados permiten verificar las acciones realizadas. La revisión académica y la presentación corresponden al estudiante.
