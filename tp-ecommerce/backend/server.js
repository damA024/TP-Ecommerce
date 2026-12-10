import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { getAllTeddies, getOneTeddy, orderTeddies } from './controllers/teddy.js';
import { isProductId } from '../frontend/js/validation.js';

const port = Number(process.env.PORT ?? 3000);
const host = '127.0.0.1';
const mediaTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
};

function sendJson(response, { status, body }) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(body));
}

function failure(response, status, message) {
  sendJson(response, { status, body: { message } });
}

async function order(request, response) {
  if (request.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return failure(response, 415, 'Envoyez la commande au format JSON.');
  }

  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size <= 100_000) chunks.push(chunk);
  }
  if (size > 100_000) return failure(response, 413, 'La commande dépasse la taille maximale.');

  let payload;
  try {
    payload = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return failure(response, 400, 'Le JSON de la commande est invalide.');
  }

  sendJson(response, orderTeddies(payload));
}

function assetFor(pathname) {
  if (pathname === '/') return new URL('../frontend/index.html', import.meta.url);
  if (/^\/(?:[a-z]+\.html|(?:css|js)\/[a-z-]+\.(?:css|js))$/u.test(pathname)) {
    return new URL(`../frontend${pathname}`, import.meta.url);
  }
  if (/^\/images\/teddy_[1-5]\.jpg$/u.test(pathname)) {
    return new URL(`.${pathname}`, import.meta.url);
  }
  return null;
}

const server = createServer(async (request, response) => {
  try {
    const { pathname } = new URL(request.url, 'http://localhost');
    if (request.method === 'GET' && pathname === '/api/teddies') {
      return sendJson(response, getAllTeddies());
    }
    if (request.method === 'POST' && pathname === '/api/teddies/order') {
      return await order(request, response);
    }
    if (request.method === 'GET' && pathname.startsWith('/api/teddies/')) {
      const id = pathname.slice('/api/teddies/'.length);
      if (isProductId(id)) return sendJson(response, getOneTeddy(id));
      return failure(response, 404, 'Cette peluche est introuvable.');
    }

    const asset = assetFor(pathname);
    if (!asset || !['GET', 'HEAD'].includes(request.method)) {
      return failure(response, 404, 'Cette page est introuvable.');
    }

    const content = await readFile(asset);
    response.writeHead(200, {
      'Content-Type': mediaTypes[extname(asset.pathname)],
      'Content-Length': content.length,
    });
    response.end(request.method === 'HEAD' ? undefined : content);
  } catch (error) {
    if (error.code === 'ENOENT') return failure(response, 404, 'Cette page est introuvable.');
    console.error(error);
    failure(response, 500, 'Le serveur n’a pas pu traiter la demande.');
  }
});

server.on('error', (error) => {
  console.error(error.code === 'EADDRINUSE' ? `Le port ${port} est déjà utilisé. Choisissez un autre PORT.` : error);
  process.exitCode = 1;
});

server.listen(port, host, () => {
  console.log(`Orinoco est accessible sur http://${host}:${server.address().port}`);
});
