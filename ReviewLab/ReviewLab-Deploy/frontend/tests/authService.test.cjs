const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const sourcePath = path.join(__dirname, '../src/services/authService.js');
const source = fs.readFileSync(sourcePath, 'utf8')
  .replace("import api from './api';", 'const api = globalThis.apiStub;')
  .replace('export const authService =', 'globalThis.authService =');

const user = { id: 1, name: 'Usuario de prueba', email: 'prueba@example.test' };

function tokenWith(payload, header = { alg: 'HS256', typ: 'JWT' }) {
  const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
  return `${encode(header)}.${encode(payload)}.testsignature`;
}

function loadService(entries = {}, post = async () => ({ data: {} })) {
  const values = new Map(Object.entries(entries));
  const localStorage = {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key)
  };
  const context = vm.createContext({
    localStorage,
    atob,
    apiStub: { post }
  });
  vm.runInContext(source, context, { filename: sourcePath });
  return { service: context.authService, values };
}

const futureExpiry = () => Math.floor(Date.now() / 1000) + 3600;

test('conserva una sesión válida y devuelve el usuario', () => {
  const { service, values } = loadService({
    token: tokenWith({ exp: futureExpiry() }),
    user: JSON.stringify(user)
  });
  assert.equal(service.isAuthenticated(), true);
  assert.equal(JSON.stringify(service.getCurrentUser()), JSON.stringify(user));
  assert.equal(values.size, 2);
});

test('devuelve una sesión vacía sin lanzar errores', () => {
  const { service, values } = loadService();
  assert.equal(service.getCurrentUser(), null);
  assert.equal(service.isAuthenticated(), false);
  assert.equal(values.size, 0);
});

test('limpia token y usuario cuando el JSON del usuario está corrupto', () => {
  const { service, values } = loadService({
    token: tokenWith({ exp: futureExpiry() }),
    user: '{invalid JSON'
  });
  assert.equal(service.getCurrentUser(), null);
  assert.equal(values.size, 0);
});

test('limpia usuarios incompletos y valores JSON incompatibles', () => {
  for (const stored of [null, [], {}, 'usuario', { ...user, id: 0 }]) {
    const { service, values } = loadService({
      token: tokenWith({ exp: futureExpiry() }),
      user: JSON.stringify(stored)
    });
    assert.equal(service.isAuthenticated(), false);
    assert.equal(values.size, 0);
  }
});

test('limpia sesiones parciales con solo token o solo usuario', () => {
  for (const entries of [
    { token: tokenWith({ exp: futureExpiry() }) },
    { user: JSON.stringify(user) }
  ]) {
    const { service, values } = loadService(entries);
    assert.equal(service.isAuthenticated(), false);
    assert.equal(values.size, 0);
  }
});

test('limpia tokens vencidos y fechas de vencimiento inválidas', () => {
  for (const payload of [{ exp: 1 }, {}, { exp: '9999999999' }, null]) {
    const { service, values } = loadService({
      token: tokenWith(payload),
      user: JSON.stringify(user)
    });
    assert.equal(service.isAuthenticated(), false);
    assert.equal(values.size, 0);
  }
});

test('limpia tokens malformados y tokens sin algoritmo firmado', () => {
  for (const token of [
    'token-sin-segmentos',
    'a.b.c.d',
    'a.b.c',
    'a..c',
    tokenWith({ exp: futureExpiry() }) + '!',
    tokenWith({ exp: futureExpiry() }, { alg: 'none' }),
    tokenWith({ exp: futureExpiry() }, null)
  ]) {
    const { service, values } = loadService({ token, user: JSON.stringify(user) });
    assert.equal(service.isAuthenticated(), false);
    assert.equal(values.size, 0);
  }
});

test('login conserva la respuesta y almacena las dos partes de la sesión', async () => {
  const token = tokenWith({ exp: futureExpiry() });
  const response = { status: 'success', token, user };
  const requests = [];
  const { service, values } = loadService({}, async (...args) => {
    requests.push(args);
    return { data: response };
  });
  assert.equal(await service.login(user.email, 'password'), response);
  assert.equal(requests[0][0], '/auth/login');
  assert.equal(requests[0][1].email, user.email);
  assert.equal(values.get('token'), token);
  assert.equal(values.get('user'), JSON.stringify(user));
  assert.equal(service.isAuthenticated(), true);
});

test('registro conserva la llamada y el resultado de la API', async () => {
  const response = { status: 'success', user };
  const requests = [];
  const { service, values } = loadService({}, async (...args) => {
    requests.push(args);
    return { data: response };
  });
  assert.equal(await service.register(user.name, user.email, 'password'), response);
  assert.equal(requests[0][0], '/auth/register');
  assert.equal(requests[0][1].name, user.name);
  assert.equal(values.size, 0);
});

test('logout elimina el token y los datos del usuario', () => {
  const { service, values } = loadService({
    token: tokenWith({ exp: futureExpiry() }),
    user: JSON.stringify(user)
  });
  service.logout();
  assert.equal(values.size, 0);
  assert.equal(service.isAuthenticated(), false);
});
