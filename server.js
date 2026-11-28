import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const root = process.cwd();
const requestedPort = Number(process.env.PORT) || 4173;
const types = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8', '.webmanifest':'application/manifest+json; charset=utf-8', '.svg':'image/svg+xml', '.png':'image/png' };
const handleRequest = async (req,res) => {
  const url = new URL(req.url, 'http://localhost');
  let path = normalize(decodeURIComponent(url.pathname)).replace(/^([/\\]|\.\.(?:[/\\]|$))+/g, '');
  if (!path || path.endsWith('/')) path += 'index.html';
  try { const body = await readFile(join(root,path)); res.writeHead(200, {'Content-Type':types[extname(path)] || 'application/octet-stream','Cache-Control':'no-cache'}); res.end(body); }
  catch { try {res.writeHead(200, {'Content-Type':types['.html']}); res.end(await readFile(join(root,'index.html')));} catch {res.writeHead(404);res.end('Not found');} }
};

function listen(port) {
  const server = createServer(handleRequest);
  server.once('error', error => {
    if (error.code === 'EADDRINUSE' && !process.env.PORT) {
      console.log(`Port ${port} is busy; trying ${port + 1}.`);
      listen(port + 1);
      return;
    }
    console.error(error.message);
    process.exitCode = 1;
  });
  server.listen(port, '0.0.0.0', () => console.log(`日本旅行日語 ready at http://localhost:${port}`));
}

listen(requestedPort);
