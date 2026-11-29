const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { readFile } = require('node:fs/promises');
const path = require('node:path');
const { createRequire } = require('node:module');
const { test } = require('node:test');

// Copy this file to backend/test, or supply REVIEWLAB_BACKEND_DIR when running it externally.
const backendDir = process.env.REVIEWLAB_BACKEND_DIR || path.resolve(__dirname, '..');
const backendRequire = createRequire(path.join(backendDir, 'package.json'));
const { Pool } = backendRequire('pg');

test('ReviewLab API con PostgreSQL y esquema aislado', async (t) => {
  assert.ok(process.env.TEST_DATABASE_URL, 'Define TEST_DATABASE_URL para la instancia de prueba.');
  assert.ok(process.env.JWT_SECRET, 'Define JWT_SECRET para la instancia de prueba.');

  const databaseUrl = new URL(process.env.TEST_DATABASE_URL);
  const schema = `reviewlab_test_${randomUUID().replaceAll('-', '')}`;
  const adminPool = new Pool({ connectionString: databaseUrl.href });
  let appPool;
  let server;

  t.after(async () => {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
        server.closeIdleConnections();
      });
    }
    if (appPool) await appPool.end();
    await adminPool.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
    await adminPool.end();
  });

  await adminPool.query(`CREATE SCHEMA "${schema}"`);
  const existingOptions = databaseUrl.searchParams.get('options') || '';
  databaseUrl.searchParams.set('options', `${existingOptions} -csearch_path=${schema}`.trim());
  process.env.DATABASE_URL = databaseUrl.href;
  process.env.NODE_ENV = 'test';

  const app = backendRequire('./src/app');
  appPool = backendRequire('./src/config/database');
  const sql = await readFile(path.join(backendDir, 'src/db/schema.sql'), 'utf8');
  await appPool.query(sql);
  server = await new Promise((resolve, reject) => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
    listener.on('error', reject);
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  async function request(method, route, body, token) {
    const response = await fetch(baseUrl + route, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` })
      },
      ...(body !== undefined && { body: JSON.stringify(body) })
    });
    return { status: response.status, data: await response.json() };
  }

  const account = { name: 'Creador de prueba', email: 'creador@example.test', password: 'Prueba-2026!' };
  const project = {
    title: 'Portafolio de fotografía',
    description: 'Proyecto creado durante la comprobación de la API.',
    category: 'Fotografía',
    image_url: 'https://example.test/portafolio.jpg'
  };
  let userId;
  let token;
  let projectId;

  await t.test('Disponibilidad de la API', async () => {
    const result = await request('GET', '/health');
    assert.equal(result.status, 200);
    assert.equal(result.data.status, 'success');
  });

  await t.test('HU01 registro válido sin exponer la contraseña', async () => {
    const result = await request('POST', '/api/auth/register', account);
    assert.equal(result.status, 201);
    assert.equal(result.data.user.name, account.name);
    assert.equal(result.data.user.email, account.email);
    assert.equal('password_hash' in result.data.user, false);
    userId = result.data.user.id;
    assert.ok(Number.isInteger(userId));
  });

  await t.test('HU01 registro duplicado', async () => {
    const result = await request('POST', '/api/auth/register', account);
    assert.equal(result.status, 409);
  });

  await t.test('HU01 correo inválido', async () => {
    const result = await request('POST', '/api/auth/register', { ...account, email: 'sin-arroba' });
    assert.equal(result.status, 400);
  });

  await t.test('HU01 nombre formado por espacios', async () => {
    const result = await request('POST', '/api/auth/register', { ...account, name: '   ', email: 'vacio@example.test' });
    assert.equal(result.status, 400);
  });

  await t.test('HU01 nombre de 256 caracteres', async () => {
    const result = await request('POST', '/api/auth/register', { ...account, name: 'a'.repeat(256), email: 'largo@example.test' });
    assert.equal(result.status, 400);
  });

  await t.test('HU01 correo fuera del límite de almacenamiento', async () => {
    const email = `${'a'.repeat(64)}@${'b'.repeat(63)}.${'c'.repeat(63)}.${'d'.repeat(63)}.test`;
    assert.ok(email.length > 255);
    const result = await request('POST', '/api/auth/register', { ...account, email });
    assert.equal(result.status, 400);
  });

  await t.test('HU01 contraseña demasiado corta', async () => {
    const result = await request('POST', '/api/auth/register', { ...account, password: '123' });
    assert.equal(result.status, 400);
  });

  await t.test('HU02 credenciales incorrectas', async () => {
    const result = await request('POST', '/api/auth/login', { email: account.email, password: 'incorrecta' });
    assert.equal(result.status, 401);
    assert.equal('token' in result.data, false);
  });

  await t.test('HU02 inicio de sesión correcto', async () => {
    const result = await request('POST', '/api/auth/login', { email: account.email, password: account.password });
    assert.equal(result.status, 200);
    assert.equal(result.data.user.id, userId);
    token = result.data.token;
    assert.equal(typeof token, 'string');
    assert.equal(token.split('.').length, 3);
  });

  await t.test('HU03 creación protegida sin sesión', async () => {
    const result = await request('POST', '/api/projects', project);
    assert.equal(result.status, 401);
  });

  await t.test('HU03 creación con token inválido', async () => {
    const result = await request('POST', '/api/projects', project, 'token-invalido');
    assert.equal(result.status, 401);
  });

  await t.test('HU03 título requerido', async () => {
    const result = await request('POST', '/api/projects', { ...project, title: '   ' }, token);
    assert.equal(result.status, 400);
  });

  await t.test('HU03 descripción requerida', async () => {
    const result = await request('POST', '/api/projects', { ...project, description: '' }, token);
    assert.equal(result.status, 400);
  });

  await t.test('HU03 título de 256 caracteres', async () => {
    const result = await request('POST', '/api/projects', { ...project, title: 'a'.repeat(256) }, token);
    assert.equal(result.status, 400);
  });

  await t.test('HU03 categoría de 101 caracteres', async () => {
    const result = await request('POST', '/api/projects', { ...project, category: 'a'.repeat(101) }, token);
    assert.equal(result.status, 400);
  });

  await t.test('HU03 URL de imagen de más de 500 caracteres', async () => {
    const result = await request('POST', '/api/projects', { ...project, image_url: `https://example.test/${'a'.repeat(500)}` }, token);
    assert.equal(result.status, 400);
  });

  await t.test('HU03 URL con protocolo distinto de HTTP o HTTPS', async () => {
    const result = await request('POST', '/api/projects', { ...project, image_url: 'ftp://example.test/imagen.jpg' }, token);
    assert.equal(result.status, 400);
  });

  await t.test('HU03 creación válida y asociación al autor', async () => {
    const result = await request('POST', '/api/projects', project, token);
    assert.equal(result.status, 201);
    assert.equal(result.data.project.title, project.title);
    assert.equal(result.data.project.user_id, userId);
    projectId = result.data.project.id;
    assert.ok(Number.isInteger(projectId));
  });

  await t.test('HU03 imagen opcional vacía', async () => {
    const result = await request('POST', '/api/projects', { ...project, title: 'Proyecto sin imagen', image_url: '' }, token);
    assert.equal(result.status, 201);
  });

  await t.test('HU04 listado con los proyectos persistidos y su autor', async () => {
    const result = await request('GET', '/api/projects');
    assert.equal(result.status, 200);
    assert.equal(result.data.count, 2);
    assert.equal(result.data.data.length, 2);
    const savedProject = result.data.data.find((item) => item.id === projectId);
    assert.equal(savedProject.title, project.title);
    assert.equal(savedProject.author_name, account.name);
  });

  await t.test('HU05 detalle del proyecto', async () => {
    const result = await request('GET', `/api/projects/${projectId}`);
    assert.equal(result.status, 200);
    assert.equal(result.data.data.id, projectId);
    assert.equal(result.data.data.description, project.description);
    assert.equal(result.data.data.author_name, account.name);
  });

  await t.test('HU05 proyecto inexistente', async () => {
    const result = await request('GET', '/api/projects/2147483647');
    assert.equal(result.status, 404);
  });

  for (const id of ['abc', '0', '-1', '1.5', '1e2', '999999999999999999999999']) {
    await t.test(`HU05 identificador inválido ${id}`, async () => {
      const result = await request('GET', `/api/projects/${id}`);
      assert.equal(result.status, 400);
    });
  }
});
