'use strict';

const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const planets = require('./planets');

const publicDir = path.join(__dirname, 'public');
const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8'
};

function send(res, method, status, body, contentType, extraHeaders = {}) {
  const data = Buffer.isBuffer(body) ? body : Buffer.from(body);
  res.writeHead(status, {
    'Content-Type': contentType,
    'Content-Length': data.length,
    'X-Content-Type-Options': 'nosniff',
    ...extraHeaders
  });
  res.end(method === 'HEAD' ? undefined : data);
}

function sendJson(res, method, status, value, headers) {
  send(res, method, status, JSON.stringify(value), 'application/json; charset=utf-8', headers);
}

function isInside(root, target) {
  const relative = path.relative(root, target);
  return relative !== '' && relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}

async function handleRequest(req, res) {
  const method = req.method;
  if (method !== 'GET' && method !== 'HEAD') {
    sendJson(res, method, 405, { error: 'Method not allowed' }, { Allow: 'GET, HEAD' });
    return;
  }

  let pathname;
  try {
    const rawPath = (req.url || '').split('?')[0];
    if (!rawPath.startsWith('/')) throw new URIError('Invalid path');
    pathname = decodeURIComponent(rawPath);
    if (/[\\:\x00-\x1f\x7f]/.test(pathname) || pathname.split('/').some(part => part === '.' || part === '..')) {
      throw new URIError('Invalid path');
    }
  } catch {
    sendJson(res, method, 400, { error: 'Invalid path' });
    return;
  }

  if (pathname === '/api/planets') {
    sendJson(res, method, 200, { planets });
    return;
  }
  if (pathname.startsWith('/api/planets/')) {
    const id = pathname.slice('/api/planets/'.length);
    const planet = planets.find(item => item.id === id);
    if (planet) sendJson(res, method, 200, { planet });
    else sendJson(res, method, 404, { error: 'Planet not found' });
    return;
  }
  if (pathname === '/api' || pathname.startsWith('/api/')) {
    sendJson(res, method, 404, { error: 'Not found' });
    return;
  }

  const asset = pathname === '/' ? 'index.html' : pathname.slice(1);
  if (!asset || asset.split('/').some(part => part.startsWith('.'))) {
    send(res, method, 404, 'Not found', 'text/plain; charset=utf-8');
    return;
  }

  try {
    const root = await fs.realpath(publicDir);
    const target = await fs.realpath(path.join(root, asset));
    if (!isInside(root, target) || !(await fs.stat(target)).isFile()) {
      send(res, method, 404, 'Not found', 'text/plain; charset=utf-8');
      return;
    }
    const data = await fs.readFile(target);
    send(res, method, 200, data, mimeTypes[path.extname(target).toLowerCase()] || 'application/octet-stream');
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR' || error.code === 'ELOOP') {
      send(res, method, 404, 'Not found', 'text/plain; charset=utf-8');
    } else {
      console.error('Static file error:', error);
      send(res, method, 500, 'Internal server error', 'text/plain; charset=utf-8');
    }
  }
}

function createServer() {
  return http.createServer((req, res) => {
    handleRequest(req, res).catch(error => {
      console.error('Request error:', error);
      if (!res.headersSent) sendJson(res, req.method, 500, { error: 'Internal server error' });
      else res.destroy();
    });
  });
}

if (require.main === module) {
  const port = process.env.PORT || 3000;
  createServer().listen(port, '127.0.0.1', () => {
    console.log(`Solar system server listening on http://127.0.0.1:${port}`);
  });
}

module.exports = { createServer };
