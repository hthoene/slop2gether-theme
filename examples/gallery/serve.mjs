import { createReadStream, statSync } from 'node:fs';
import console from 'node:console';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';
import process from 'node:process';
import { URL } from 'node:url';

const dist = join(import.meta.dirname, 'dist');
const port = Number(process.argv[2] ?? 8080);
const types = {
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.vtt': 'text/vtt',
  '.webm': 'video/webm',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

function find(url) {
  const { pathname } = new URL(url, 'http://localhost');
  const file = normalize(join(dist, decodeURIComponent(pathname)));
  if (!file.startsWith(dist + sep)) return;
  const path = file.endsWith(sep) ? join(file, 'index.html') : file;
  const stats = statSync(path, { throwIfNoEntry: false });
  return stats?.isFile() ? { path, size: stats.size } : undefined;
}

createServer((request, response) => {
  let file;
  try {
    file = find(request.url);
  } catch {
    // Malformed addresses do not match a file.
  }
  if (!file) return response.writeHead(404).end('Not found');
  const { path, size } = file;
  const headers = {
    'Content-Type': types[extname(path)] ?? 'application/octet-stream',
    'Cache-Control': 'no-cache',
    'Accept-Ranges': 'bytes',
  };
  // Browsers request parts of a recording to seek in it.
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range ?? '');
  const start = Number(range?.[1] ?? 0);
  const end = Math.min(Number(range?.[2] || size - 1), size - 1);
  if (range && start > end) {
    return response.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
  }
  if (range) headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
  response.writeHead(range ? 206 : 200, {
    ...headers,
    'Content-Length': size ? end - start + 1 : 0,
  });
  if (request.method === 'HEAD' || !size) return response.end();
  createReadStream(path, { start, end }).pipe(response);
}).listen(port, '127.0.0.1', () => console.log(`Component gallery: http://localhost:${port}/`));
