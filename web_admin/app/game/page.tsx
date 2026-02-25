'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function GamePage() {
  const [exists, setExists] = useState<boolean | null>(null);

  useEffect(() => {
    fetch('/api/launch-game?action=web-exists')
      .then((r) => r.json())
      .then((d) => setExists(d.exists));
  }, []);

  if (exists === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-900">
        <div className="text-slate-400">Проверка...</div>
      </div>
    );
  }

  if (!exists) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-slate-900 p-8">
        <h1 className="text-xl font-semibold text-white">Веб-версия не собрана</h1>
        <p className="max-w-md text-center text-slate-400">
          Сначала соберите игру для веб в Ren'Py: Web (Beta) → Build Web Application.
          <br />
          Или нажмите «Собрать для веб» в админке.
        </p>
        <Link
          href="/"
          className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
        >
          ← В админку
        </Link>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 flex flex-col bg-black">
      <div className="flex shrink-0 items-center justify-between border-b border-slate-700 bg-slate-800 px-4 py-2">
        <Link
          href="/"
          className="rounded px-3 py-1.5 text-sm text-slate-300 hover:bg-slate-700 hover:text-white"
        >
          ← Админка
        </Link>
        <span className="text-sm text-slate-500">ProjectXSchool — игра в браузере</span>
        <div className="w-20" />
      </div>
      <iframe
        src="/api/game-files/"
        className="min-h-0 flex-1 border-0"
        title="Игра"
        allow="autoplay; fullscreen"
      />
    </div>
  );
}
