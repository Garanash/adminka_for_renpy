import { NextResponse } from 'next/server';
import path from 'path';
import { promises as fs } from 'fs';
import { PROJECT_ROOT } from '../../_paths';

const WEB_BUILD_NAME = 'ProjectXSchool-0.1.0-web';
const WEB_DISTS = path.join(path.dirname(PROJECT_ROOT), 'ProjectXSchool-0.1.0-dists');
const WEB_BUILD_DIR = path.join(WEB_DISTS, WEB_BUILD_NAME);

const MIME: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.wasm': 'application/wasm',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.css': 'text/css',
  '.data': 'application/octet-stream',
  '.zip': 'application/zip',
};

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ path?: string[] }> }
) {
  try {
    await fs.access(WEB_BUILD_DIR);
  } catch {
    return new NextResponse('Web build not found', { status: 404 });
  }

  const { path: pathSegments } = await params;
  const safePath = pathSegments?.length
    ? pathSegments.filter((p) => p && !p.includes('..')).join(path.sep)
    : 'index.html';

  const fullPath = path.resolve(WEB_BUILD_DIR, safePath);
  if (!fullPath.startsWith(WEB_BUILD_DIR)) {
    return new NextResponse('Forbidden', { status: 403 });
  }

  try {
    const stat = await fs.stat(fullPath);
    if (stat.isDirectory()) {
      const idx = path.join(fullPath, 'index.html');
      try {
        await fs.access(idx);
      } catch {
        return new NextResponse('Not found', { status: 404 });
      }
      const buf = await fs.readFile(idx);
      return new NextResponse(buf, {
        headers: { 'Content-Type': 'text/html' },
      });
    }

    const buf = await fs.readFile(fullPath);
    const ext = path.extname(safePath).toLowerCase();
    const contentType = MIME[ext] || 'application/octet-stream';
    return new NextResponse(buf, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch {
    return new NextResponse('Not found', { status: 404 });
  }
}
