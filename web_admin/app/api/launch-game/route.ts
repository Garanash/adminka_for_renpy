import { NextResponse } from 'next/server';
import { spawn } from 'child_process';
import path from 'path';
import { promises as fs } from 'fs';
import { PROJECT_ROOT } from '../_paths';

const RENPY_SDK = path.join(PROJECT_ROOT, 'renpy-sdk');
const RENPY_SH = path.join(RENPY_SDK, 'renpy.sh');
const RENPY_PY = path.join(RENPY_SDK, 'renpy.py');

const WEB_BUILD_NAME = 'ProjectXSchool-0.1.0-web';
const WEB_DISTS = path.join(path.dirname(PROJECT_ROOT), 'ProjectXSchool-0.1.0-dists');
const WEB_BUILD_DIR = path.join(WEB_DISTS, WEB_BUILD_NAME);

function runRenpy(args: string[]): Promise<{ ok: boolean; error?: string }> {
  return new Promise((resolve) => {
    const isWin = process.platform === 'win32';
    const cmd = isWin
      ? [path.join(RENPY_SDK, 'lib', 'py3-windows-x86_64', 'python.exe'), RENPY_PY, ...args]
      : [RENPY_SH, ...args];

    const child = spawn(cmd[0], cmd.slice(1), {
      cwd: PROJECT_ROOT,
      detached: true,
      stdio: 'ignore',
      env: { ...process.env },
    });
    child.unref();
    child.on('error', (err) => resolve({ ok: false, error: err.message }));
    child.on('spawn', () => resolve({ ok: true }));
  });
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url || '');
  const action = searchParams.get('action');

  if (action === 'web-exists') {
    try {
      await fs.access(path.join(WEB_BUILD_DIR, 'index.html'));
      return NextResponse.json({ exists: true, path: WEB_BUILD_DIR });
    } catch {
      return NextResponse.json({ exists: false });
    }
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
}

export async function POST(req: Request) {
  try {
    const { action } = (await req.json().catch(() => ({}))) as { action?: string };

    if (action === 'desktop') {
      const result = await runRenpy([PROJECT_ROOT]);
      if (!result.ok) {
        return NextResponse.json({ ok: false, error: result.error || 'Не удалось запустить' });
      }
      return NextResponse.json({ ok: true, message: 'Launcher запущен' });
    }

    if (action === 'web-build') {
      const result = await runRenpy(['launcher', 'web_build', PROJECT_ROOT]);
      if (!result.ok) {
        return NextResponse.json({ ok: false, error: result.error || 'Ошибка сборки' });
      }
      return NextResponse.json({ ok: true, message: 'Сборка запущена (подождите несколько минут)' });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 });
  }
}
