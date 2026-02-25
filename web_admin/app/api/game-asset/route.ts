import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

import { GAME_DIR } from '../_paths';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const p = searchParams.get('path');
  if (!p || p.includes('..')) {
    return new NextResponse('Bad request', { status: 400 });
  }
  try {
    const fullPath = path.join(GAME_DIR, p);
    const buf = await fs.readFile(fullPath);
    const ext = path.extname(p).toLowerCase();
    const types: Record<string, string> = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ogg': 'audio/ogg', '.ogv': 'video/ogg', '.webm': 'video/webm', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
    const contentType = types[ext] || 'application/octet-stream';
    return new NextResponse(buf, { headers: { 'Content-Type': contentType } });
  } catch {
    return new NextResponse('Not found', { status: 404 });
  }
}
