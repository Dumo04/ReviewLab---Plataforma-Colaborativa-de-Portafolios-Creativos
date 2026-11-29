# Flujo de control de versiones de la actividad 4

## Línea base y ramas

La línea base es main en 4689799 del 3 de junio de 2026. La intervención del 29 de noviembre conserva esa referencia.

- man-a4/desarrollo acumula las historias y su documentación.
- man-a4/hu01-registro a man-a4/hu05-detalle contienen cada implementación.
- Cada historia vuelve a desarrollo mediante una fusión explícita con --no-ff.
- man-a4/pruebas ejecuta las comprobaciones y registra sus resultados.
- man-a4/integracion recibe la versión comprobada.

Estas ramas representan etapas del flujo. La comprobación se realiza en el equipo local con una base de datos de prueba y compilación de producción del cliente. Los nombres de ramas no acreditan despliegues en servidores distintos.

## Reproducción de la aplicación

1. Clonar el repositorio y seleccionar man-a4/integracion.
2. Dentro de ReviewLab/ReviewLab-Deploy/backend, ejecutar npm ci.
3. Crear una base PostgreSQL vacía y ejecutar src/db/schema.sql.
4. Copiar .env.example a .env y completar la conexión y la clave JWT.
5. Ejecutar npm start.
6. Dentro de ReviewLab/ReviewLab-Deploy/frontend, ejecutar npm ci.
7. Copiar .env.example a .env y ejecutar npm run dev.
8. Abrir la URL local de Vite. Registrar cuenta, iniciar sesión, publicar y consultar el catálogo y el detalle.

Para compilar el cliente se utiliza npm run build. Las pruebas de integración requieren una base de datos exclusiva de pruebas configurada mediante TEST_DATABASE_URL.

## Comandos que se documentan

clone, status, remote, branch, add, commit, push y log. El archivo .gitignore se comprueba con git check-ignore -v. La opción ignore del enunciado se implementa mediante ese archivo.
