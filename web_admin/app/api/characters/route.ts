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
  return str.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_-]/g, '') || 'img';
}

async function normalizeCharacterImages(data: unknown[]): Promise<unknown[]> {
  if (!Array.isArray(data)) return data;
  const result: unknown[] = [];
  for (const ch of data) {
    const character = { ...ch } as Record<string, unknown>;
    const id = (character.id as string) || '';
    const subdir = id.replace(/\s+/g, '_') || 'chars';
    const images = (character.images as { tag?: string; file?: string }[]) || [];
    const seen = new Set<string>();
    const newImages: { tag: string; file: string }[] = [];
    for (const img of images) {
      const tag = (img.tag || '').trim();
      let file = (img.file || '').trim();
      if (!tag) continue;
      const tagSlug = slug(tag) || `pose_${newImages.length}`;
      const base = path.basename(file, path.extname(file));
      const needsNormalize = file && base !== tagSlug && (base.length > 20 || /[\d_]{10,}/.test(base));
      if (file && needsNormalize) {
        try {
          const srcPath = path.join(GAME_DIR, file);
          await fs.access(srcPath);
          const ext = path.extname(file) || '.png';
          const newFileName = `${tagSlug}${ext}`;
          const destPath = path.join(GAME_DIR, 'images', subdir, newFileName);
          await fs.mkdir(path.dirname(destPath), { recursive: true });
          await fs.copyFile(srcPath, destPath);
          file = `images/${subdir}/${newFileName}`;
        } catch {
          // ignore, keep original path
        }
      }
      if (!seen.has(tag)) {
        seen.add(tag);
        newImages.push({ tag, file });
      }
    }
    character.images = newImages;
    result.push(character);
  }
  return result;
}

export async function GET() {
  const data = await loadJson('admin_characters.json', []);
  return NextResponse.json(Array.isArray(data) ? data : []);
}

export async function POST(req: Request) {
  let data = await req.json();
  data = await normalizeCharacterImages(data);
  await saveJson('admin_characters.json', data);
  return NextResponse.json({ ok: true });
}
