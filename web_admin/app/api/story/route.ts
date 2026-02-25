import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { DATA_DIR } from '../_paths';

export const dynamic = 'force-dynamic';

const NO_CACHE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate',
  'Pragma': 'no-cache',
};

async function loadJson(name: string, def: unknown) {
  try {
    const p = path.join(DATA_DIR, name);
    const data = await fs.readFile(p, 'utf-8');
    return JSON.parse(data);
  } catch {
    return def;
  }
}

async function saveJson(name: string, data: unknown) {
  const p = path.join(DATA_DIR, name);
  await fs.mkdir(path.dirname(p), { recursive: true });
  await fs.writeFile(p, JSON.stringify(data, null, 2), 'utf-8');
}

export async function GET() {
  const data = await loadJson('admin_story.json', { scenes: [] });
  return NextResponse.json(data, { headers: NO_CACHE_HEADERS });
}

export async function POST(req: Request) {
  const data = await req.json();
  await saveJson('admin_story.json', data);
  return NextResponse.json({ ok: true });
}
