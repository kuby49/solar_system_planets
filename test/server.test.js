'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { createServer } = require('../server');

const expected = [
  ['mercury', 'Mercury', 'Terrestrial'],
  ['venus', 'Venus', 'Terrestrial'],
  ['earth', 'Earth', 'Terrestrial'],
  ['mars', 'Mars', 'Terrestrial'],
  ['jupiter', 'Jupiter', 'Gas giant'],
  ['saturn', 'Saturn', 'Gas giant'],
  ['uranus', 'Uranus', 'Ice giant'],
  ['neptune', 'Neptune', 'Ice giant'],
  ['pluto', 'Pluto', 'Dwarf planet'],
];

let server;
let port;

test.before(async () => {
  server = createServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  port = server.address().port;
});

test.after(async () => {
  if (server && server.listening) {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
});

function get(path) {
  return new Promise((resolve, reject) => {
    const request = http.get({ hostname: '127.0.0.1', port, path }, response => {
      const chunks = [];
      response.on('data', chunk => chunks.push(chunk));
      response.on('end', () => resolve({
        status: response.statusCode,
        contentType: response.headers['content-type'] || '',
        body: Buffer.concat(chunks).toString('utf8'),
      }));
      response.on('error', reject);
    });
    request.on('error', reject);
  });
}

function json(response, status) {
  assert.equal(response.status, status);
  assert.match(response.contentType, /^application\/json(?:\s*;|$)/i);
  return JSON.parse(response.body);
}

test('planet list contains eight planets followed by a complete Pluto record', async () => {
  const { planets } = json(await get('/api/planets'), 200);
  assert.ok(Array.isArray(planets));
  assert.equal(planets.length, expected.length);

  for (const [index, planet] of planets.entries()) {
    const [id, name, type] = expected[index];
    assert.equal(planet.id, id);
    assert.equal(planet.name, name);
    assert.equal(planet.type, type);
    assert.equal(planet.order, index + 1);
    for (const field of ['id', 'name', 'type', 'tagline', 'description', 'fact', 'accent']) {
      assert.equal(typeof planet[field], 'string', `${id}.${field} must be a string`);
      assert.ok(planet[field].trim(), `${id}.${field} must not be empty`);
    }
    assert.match(planet.accent, /^#[0-9a-f]{6}$/i, `${id}.accent must be a hex color`);
    for (const field of ['order', 'diameterKm', 'distanceMillionKm', 'yearEarthDays', 'dayEarthHours', 'moons']) {
      assert.equal(typeof planet[field], 'number', `${id}.${field} must be a number`);
      assert.ok(Number.isFinite(planet[field]), `${id}.${field} must be finite`);
    }
    for (const field of ['diameterKm', 'distanceMillionKm', 'yearEarthDays']) {
      assert.ok(planet[field] > 0, `${id}.${field} must be positive`);
    }
    assert.notEqual(planet.dayEarthHours, 0, `${id}.dayEarthHours must be nonzero`);
    assert.ok(Number.isInteger(planet.moons) && planet.moons >= 0, `${id}.moons must be a nonnegative integer`);
  }
});

test('Pluto detail matches its list record and explains its classification', async () => {
  const { planets } = json(await get('/api/planets'), 200);
  const { planet } = json(await get('/api/planets/pluto'), 200);
  assert.deepEqual(planet, planets.find(item => item.id === 'pluto'));
  assert.equal(planet.name, 'Pluto');
  assert.equal(planet.type, 'Dwarf planet');
  assert.equal(planet.order, 9);
  assert.match(planet.description, /\bdwarf planet\b/i);
  assert.match(planet.description, /(?:\b(?:once|formerly|previously|used to|was|considered|classified|regarded|from)\b[^.]*?\b(?<!dwarf )planet\b|\bplanet\b[^.]*?\buntil\b)/i);
});

test('every detail endpoint matches its list record', async () => {
  const { planets } = json(await get('/api/planets'), 200);
  assert.equal(planets.length, expected.length);
  for (const planet of planets) {
    const detail = json(await get(`/api/planets/${planet.id}`), 200);
    assert.deepEqual(detail.planet, planet, `${planet.id} detail differs from list`);
  }
});

test('unknown planet returns a JSON 404', async () => {
  assert.deepEqual(json(await get('/api/planets/not-a-planet'), 404), { error: 'Planet not found' });
});

test('root serves HTML and any linked local application asset is accessible', async t => {
  const root = await get('/');
  assert.equal(root.status, 200);
  assert.match(root.contentType, /^text\/html(?:\s*;|$)/i);
  assert.match(root.body, /<html\b/i);

  const assets = [...root.body.matchAll(/<(?:script\b[^>]*\bsrc|link\b[^>]*\bhref)\s*=\s*["']([^"']+)["']/gi)]
    .map(match => match[1])
    .filter(asset => !/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(asset));
  if (assets.length === 0) t.diagnostic('No local linked script or stylesheet found in root HTML');
  for (const asset of assets) {
    const url = new URL(asset, 'http://localhost/');
    const response = await get(url.pathname + url.search);
    assert.equal(response.status, 200, `linked asset ${asset} should be served`);
    assert.ok(response.body.length > 0, `linked asset ${asset} should not be empty`);
  }
});

test('missing assets and traversal attempts do not expose server files', async () => {
  const missing = await get('/this-asset-does-not-exist-73a52.js');
  assert.equal(missing.status, 404);

  for (const path of ['/../server.js', '/%2e%2e/server.js', '/%2e%2e%2fserver.js']) {
    const response = await get(path);
    assert.ok([400, 403, 404].includes(response.status), `${path} returned ${response.status}`);
    assert.doesNotMatch(response.body, /createServer\s*\(/);
  }
});
