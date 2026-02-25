import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { DATA_DIR, GAME_DIR } from '../_paths';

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

function slug(str: string): string {
  return str.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_-]/g, '') || 'bg';
}

async function normalizeBackgrounds(data: unknown[]): Promise<unknown[]> {
  if (!Array.isArray(data)) return data;
  const result: Record<string, unknown>[] = [];
  for (const bg of data) {
    const b = { ...bg } as Record<string, unknown>;
    let file = (b.file as string) || '';
    const id = (b.id as string) || '';
    const needsNormalize = file && /[\d\u0400-\u04ff]{2,}/.test(path.basename(file, path.extname(file)));
    if (file && needsNormalize) {
      try {
        const srcPath = path.join(GAME_DIR, file);
        await fs.access(srcPath);
        const ext = path.extname(file) || '.png';
        const idSlug = slug(id) || 'bg';
        const newFileName = `${idSlug}${ext}`;
        const destPath = path.join(GAME_DIR, 'images', 'backgrounds', newFileName);
        await fs.mkdir(path.dirname(destPath), { recursive: true });
        await fs.copyFile(srcPath, destPath);
        file = `images/backgrounds/${newFileName}`;
      } catch {
        // ignore
      }
    }
    b.file = file;
    result.push(b);
  }
  return result;
}

export async function GET() {
  const data = await loadJson('admin_backgrounds.json', []);
  return NextResponse.json(Array.isArray(data) ? data : []);
}

export async function POST(req: Request) {
  let data = await req.json();
  data = await normalizeBackgrounds(data);
  await saveJson('admin_backgrounds.json', data);
  return NextResponse.json({ ok: true });
}
