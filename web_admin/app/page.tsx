'use client';

import { useEffect, useRef, useState } from 'react';

type Dialogue = { speaker: string; text: string; sprite?: string; position?: 'left' | 'center' | 'right'; change_background?: string };
type Scene = { id: string; background: string; music: string; scene_transition?: string; dialogues: Dialogue[]; choices: { text: string; next: string; effects: Record<string, unknown> }[] };
type Character = { id: string; name: string; color: string; bio: string; icon?: string; images: { tag: string; file: string }[] };
type Background = { id: string; file: string; color: string; animated?: boolean };
type GalleryItem = { id: string; image: string; condition: string; file?: string; sceneId?: string };
type PlayerVariable = { id: string; prompt: string; default: string; maxLength: number };
type Settings = Record<string, unknown> & {
  ask_name: boolean; name_prompt_text: string; default_name: string; name_max_length: number;
  custom_variables?: PlayerVariable[];
  splash_logo?: string; menu_title?: string; menu_subtitle?: string; menu_background?: string;
  text_color?: string; text_size?: number; name_text_color?: string; name_text_size?: number;
  text_font?: string; name_text_font?: string;
  button_hover_background?: string; button_hover_color?: string; button_selected_color?: string;
  choice_hover_background?: string; choice_hover_color?: string;
  sprite_position_default?: string; sprite_effect?: string;
  config_name?: string; config_version?: string; config_window_title?: string; config_window_icon?: string;
  config_screen_width?: number; config_screen_height?: number;
  config_rollback_enabled?: boolean; config_allow_skipping?: boolean; config_has_autosave?: boolean; config_has_voice?: boolean;
  config_gl_clear_color?: string;
  config_scene_transition?: string; config_enter_transition?: string; config_exit_transition?: string; config_after_game_transition?: string;
  config_history_length?: number; config_history_current_dialogue?: boolean;
  preference_text_cps_default?: number; preference_afm_time_default?: number; preference_transitions_default?: number; preference_skip_unseen_default?: boolean;
  scene_transition?: string; dialogue_transition?: string;
};

const COLOR_PALETTE = ['#ffffff', '#50ffffff', '#c8ffc8', '#ffc8c8', '#c8c8ff', '#ffffc8', '#000000', '#333333', '#666666', '#999999', '#cccccc', '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7', '#dfe6e9'];

function ColorPicker({ value, onChange, label }: { value: string; onChange: (v: string) => void; label?: string }) {
  const validHex = (v: string) => /^#[0-9a-fA-F]{3,8}$/.test(v) ? v : '#ffffff';
  return (
    <div>
      {label && <p className="mb-1 text-sm font-medium text-slate-600">{label}</p>}
      <div className="flex flex-wrap gap-1">
        {COLOR_PALETTE.map(c => (
          <button key={c} type="button" onClick={() => onChange(c)} className={`h-7 w-7 rounded border-2 transition ${validHex(value) === c ? 'border-blue-600 ring-2 ring-blue-200' : 'border-slate-200 hover:border-slate-400'}`} style={{ backgroundColor: c }} title={c} />
        ))}
        <label className="cursor-pointer rounded border border-slate-300 p-0.5">
          <input type="color" value={validHex(value)} onChange={e => onChange(e.target.value)} className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent p-0" />
        </label>
      </div>
      <input type="text" value={value} onChange={e => onChange(e.target.value)} placeholder="#ffffff" className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-sm" />
    </div>
  );
}

function TransitionPreview({ transition }: { transition: string }) {
  const [key, setKey] = useState(0);
  const [playing, setPlaying] = useState(false);
  const run = () => { setPlaying(false); setKey(k => k + 1); setTimeout(() => setPlaying(true), 20); };
  const base = 'absolute inset-0 flex items-center justify-center bg-blue-600 text-white text-sm font-medium';
  const anim: Record<string, { from: string; to: string }> = {
    dissolve: { from: 'opacity-0', to: 'opacity-100 transition-opacity duration-700' },
    fade: { from: 'opacity-0 scale-95', to: 'opacity-100 scale-100 transition-all duration-700' },
    pixellate: { from: 'opacity-0 blur-xl', to: 'opacity-100 blur-0 transition-all duration-700' },
    move: { from: 'translate-x-full opacity-0', to: 'translate-x-0 opacity-100 transition-all duration-700' },
    none: { from: 'opacity-100', to: 'opacity-100' },
  };
  const { from: fromCls, to: toCls } = anim[transition] || anim.dissolve;
  return (
    <div key={key} className="relative h-24 overflow-hidden rounded-lg bg-slate-500">
      <div className="absolute inset-0 flex items-center justify-center text-xs text-slate-400">Сцена A</div>
      <div className={`${base} ${playing ? toCls : fromCls}`}>Сцена B</div>
      <button type="button" onClick={run} className="absolute bottom-2 right-2 rounded bg-slate-700 px-3 py-1 text-xs text-white hover:bg-slate-600">
        ▶ Воспроизвести
      </button>
    </div>
  );
}

function TextSpeedPreview({ cps }: { cps: number }) {
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sample = 'Привет! Это демонстрация скорости появления текста в игре.';
  useEffect(() => () => { if (intervalRef.current) clearInterval(intervalRef.current); }, []);
  const run = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setPlaying(true);
    setVisible(0);
    if (cps <= 0) {
      setVisible(sample.length);
      setPlaying(false);
      return;
    }
    const step = 1000 / cps;
    let n = 0;
    intervalRef.current = setInterval(() => {
      n++;
      setVisible(n);
      if (n >= sample.length) { if (intervalRef.current) clearInterval(intervalRef.current); intervalRef.current = null; setPlaying(false); }
    }, step);
  };
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-800/90 p-4">
      <p className="min-h-[2.5em] font-medium text-white" style={{ fontFamily: 'system-ui' }}>{sample.slice(0, visible)}{playing && <span className="animate-pulse">|</span>}</p>
      <button type="button" onClick={run} disabled={playing} className="mt-2 rounded bg-slate-600 px-3 py-1.5 text-xs text-white hover:bg-slate-500 disabled:opacity-50">
        ▶ Воспроизвести
      </button>
    </div>
  );
}

const FONT_OPTIONS = [
  { value: 'DejaVuSans.ttf', label: 'DejaVu Sans (по умолчанию)', web: 'DejaVu Sans, sans-serif' },
  { value: 'DejaVuSans-Bold.ttf', label: 'DejaVu Sans Bold', web: 'DejaVu Sans, sans-serif' },
  { value: 'DejaVuSans-Oblique.ttf', label: 'DejaVu Sans Italic', web: 'DejaVu Sans, sans-serif' },
  { value: 'DejaVuSansCondensed.ttf', label: 'DejaVu Sans Condensed', web: 'DejaVu Sans, sans-serif' },
];

function SpriteEffectPreview({ position, effect }: { position: string; effect: string }) {
  const [playing, setPlaying] = useState(false);
  const left = position === 'left' ? '15%' : position === 'right' ? '75%' : '45%';
  const run = () => {
    setPlaying(false);
    setTimeout(() => setPlaying(true), 50);
  };
  const eff = effect === 'fade' ? { from: 'opacity-0', to: 'opacity-100 transition-opacity duration-500' } : effect === 'zoom' ? { from: 'opacity-0 scale-75', to: 'opacity-100 scale-100 transition-all duration-500' } : { from: 'opacity-100', to: 'opacity-100' };
  const cls = playing ? eff.to : eff.from;
  return (
    <div className="space-y-2">
      <div className="relative h-32 rounded-lg bg-slate-800/90">
        <div className="absolute bottom-0 left-0 right-0 h-8 rounded-b bg-slate-900/60" />
        <div className="absolute bottom-2 left-2 right-2 h-6 rounded bg-slate-700/60" />
        <div
          className={`absolute bottom-10 h-20 w-10 rounded-t-lg bg-gradient-to-t from-indigo-600 to-indigo-400 shadow-lg ${cls}`}
          style={{ left, transform: 'translateX(-50%)' }}
        />
      </div>
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">Позиция: {position} · Эффект: {effect}</p>
        <button type="button" onClick={run} className="rounded bg-slate-600 px-2 py-1 text-xs text-white hover:bg-slate-500">▶ Показать</button>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const [tab, setTab] = useState<'story' | 'characters' | 'backgrounds' | 'gallery' | 'settings'>('story');
  const [story, setStory] = useState<{ scenes: Scene[] }>({ scenes: [] });
  const [characters, setCharacters] = useState<Character[]>([]);
  const [backgrounds, setBackgrounds] = useState<Background[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [settings, setSettings] = useState<Settings>({ ask_name: true, name_prompt_text: 'Как тебя зовут?', default_name: 'Алексей', name_max_length: 20, splash_logo: 'images/karakuli_logo.png', menu_title: 'ProjectXSchool', menu_subtitle: 'Академия Отношений' });
  const [status, setStatus] = useState('');
  const [editingScene, setEditingScene] = useState<number | null>(null);
  const [editingChar, setEditingChar] = useState<number | null>(null);
  const [modal, setModal] = useState<{ type: string; idx: number } | null>(null);
  const [webBuilding, setWebBuilding] = useState(false);
  const [previewTransitionKey, setPreviewTransitionKey] = useState<'config_scene_transition' | 'config_enter_transition' | 'config_exit_transition' | 'config_after_game_transition'>('config_scene_transition');
  const loadIdRef = useRef(0);

  const load = async () => {
    const id = ++loadIdRef.current;
    try {
      const [s, c, b, g, setData] = await Promise.all([
        fetch('/api/story', { cache: 'no-store' }).then(r => r.json()),
        fetch('/api/characters', { cache: 'no-store' }).then(r => r.json()),
        fetch('/api/backgrounds', { cache: 'no-store' }).then(r => r.json()),
        fetch('/api/gallery', { cache: 'no-store' }).then(r => r.json()),
        fetch('/api/settings', { cache: 'no-store' }).then(r => r.json()),
      ]);
      if (id !== loadIdRef.current) return;
      const storyData = s?.scenes ? s : { scenes: [] };
      setStory(storyData);
      setCharacters(Array.isArray(c) ? c : []);
      setBackgrounds(Array.isArray(b) ? b : []);
      setGallery(Array.isArray(g) ? g : []);
      setSettings(setData && typeof setData === 'object' ? { ask_name: true, name_prompt_text: 'Как тебя зовут?', default_name: 'Алексей', name_max_length: 20, splash_logo: 'images/karakuli_logo.png', menu_title: 'ProjectXSchool', menu_subtitle: 'Академия Отношений', ...setData } : { ask_name: true, name_prompt_text: 'Как тебя зовут?', default_name: 'Алексей', name_max_length: 20, splash_logo: 'images/karakuli_logo.png', menu_title: 'ProjectXSchool', menu_subtitle: 'Академия Отношений' });
      fetch('/api/generate-images', { method: 'POST' }).catch(() => {});
    } catch (e) {
      if (id !== loadIdRef.current) return;
      setStatus('Ошибка загрузки');
    }
  };

  const save = async () => {
    setStatus('Сохранение...');
    try {
      await Promise.all([
        fetch('/api/story', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(story) }),
        fetch('/api/characters', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(characters) }),
        fetch('/api/backgrounds', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(backgrounds) }),
        fetch('/api/gallery', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(gallery) }),
        fetch('/api/settings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(settings) }),
      ]);
      await fetch('/api/generate-images', { method: 'POST' });
      setStatus('Сохранено!');
    } catch (e) {
      setStatus('Ошибка');
    }
  };

  const uploadFile = async (file: File, subdir?: string, targetName?: string): Promise<string> => {
    const form = new FormData();
    form.append('file', file);
    if (subdir) form.append('subdir', subdir);
    if (targetName) form.append('targetName', targetName);
    const res = await fetch('/api/upload', { method: 'POST', body: form });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || 'Ошибка загрузки');
    return data.path;
  };

  const buildWeb = async () => {
    setWebBuilding(true);
    setStatus('Сборка веб-версии (может занять минуты)...');
    try {
      const res = await fetch('/api/launch-game', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'web-build' }),
      });
      const data = await res.json();
      if (data.ok) {
        setStatus('Сборка запущена (подождите 2–5 мин, потом «Играть в браузере»)');
      } else {
        setStatus('Ошибка: ' + (data.error || ''));
      }
    } catch (e) {
      setStatus('Ошибка сборки');
    } finally {
      setWebBuilding(false);
    }
  };

  const launchDesktop = async () => {
    try {
      const res = await fetch('/api/launch-game', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'desktop' }),
      });
      const data = await res.json();
      if (data.ok) {
        setStatus('Launcher запущен');
      } else {
        setStatus('Ошибка: ' + (data.error || ''));
      }
    } catch (e) {
      setStatus('Ошибка запуска');
    }
  };

  const importFromScript = async () => {
    setStatus('Импорт из script.rpy...');
    try {
      const res = await fetch('/api/import-script', { method: 'POST' });
      const data = await res.json();
      if (data.ok) {
        setStatus(`Импортировано ${data.count} сцен`);
        await load();
      } else {
        setStatus('Ошибка импорта: ' + (data.error || ''));
      }
    } catch (e) {
      setStatus('Ошибка импорта');
    }
  };

  useEffect(() => { load(); }, []);

  const speakers = ['narrator', 'headmaster', 'mc', ...characters.map(ch => ch.id).filter(Boolean)];
  const sceneIds = story.scenes?.map(s => s.id).filter(Boolean) ?? [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100">
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <h1 className="text-xl font-bold tracking-tight text-slate-800">
            <span className="text-blue-600">ProjectXSchool</span>
            <span className="ml-2 text-slate-500">— Редактор сценариев</span>
          </h1>
          <div className="flex flex-wrap items-center gap-3">
            <span className={`text-sm font-medium ${status.includes('Ошибка') ? 'text-red-500' : 'text-emerald-600'}`}>{status}</span>
            <button onClick={importFromScript} className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50">
              Импорт из script.rpy
            </button>
            <button onClick={save} className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700">
              Сохранить всё
            </button>
            <button onClick={launchDesktop} className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50">
              ▶ Запустить игру
            </button>
            <a href="/game" target="_blank" rel="noopener noreferrer" className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-700">
              🌐 Играть в браузере
            </a>
            <button onClick={buildWeb} disabled={webBuilding} className="rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-100 disabled:opacity-50">
              {webBuilding ? 'Сборка...' : 'Собрать для веб'}
            </button>
          </div>
        </div>
      </header>

      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex gap-1">
            {(['story', 'characters', 'backgrounds', 'gallery', 'settings'] as const).map(t => (
              <button key={t} onClick={() => setTab(t)} className={`px-5 py-4 text-sm font-medium transition ${tab === t ? 'border-b-2 border-blue-600 text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>
                {t === 'story' && 'Сюжет'}
                {t === 'characters' && 'Персонажи'}
                {t === 'backgrounds' && 'Фоны'}
                {t === 'gallery' && 'Галерея'}
                {t === 'settings' && 'Настройки'}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-6 py-8">
        {tab === 'story' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-800">Сцены и события</h2>
              <button onClick={() => { const n = (story.scenes?.length || 0) + 1; setStory({ scenes: [...(story.scenes || []), { id: `scene_${n}`, background: 'bg school', music: '', dialogues: [{ speaker: 'narrator', text: 'Новый текст.' }], choices: [{ text: 'Выбор 1', next: `scene_${n + 1}`, effects: {} }] }] }); setEditingScene((story.scenes?.length || 0)); }} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">
                + Добавить сцену
              </button>
            </div>
            <div className="space-y-3">
              {(story.scenes || []).map((sc, i) => (
                <div key={i} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div>
                    <p className="font-medium text-slate-800">Сцена {i + 1}: {sc.id || '—'}</p>
                    <p className="text-sm text-slate-500">Фон: {sc.background || '—'} · Диалогов: {(sc.dialogues || []).length} · Выборов: {(sc.choices || []).length}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setEditingScene(i)} className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-200">Редактировать</button>
                    <button onClick={() => { if (confirm('Удалить?')) { const s = [...(story.scenes || [])]; s.splice(i, 1); setStory({ scenes: s }); setEditingScene(null); } }} className="rounded-lg bg-red-50 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-100">Удалить</button>
                  </div>
                </div>
              ))}
            </div>

            {editingScene !== null && story.scenes?.[editingScene] && (
              <Modal onClose={() => setEditingScene(null)} size="lg">
                <SceneEditor scene={story.scenes[editingScene]} scenes={story.scenes} speakers={speakers} sceneIds={sceneIds} backgrounds={backgrounds} characters={characters} onUploadMusic={async f => { const ext = f.name.match(/\.[a-z]+$/i)?.[0] || '.ogg'; const name = (f.name.replace(/\.[a-z]+$/i, '').replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_-]/g, '') || 'track') + ext; return uploadFile(f, 'audio', name); }} onChange={sc => { const s = [...(story.scenes || [])]; s[editingScene] = sc; setStory({ scenes: s }); }} onClose={() => setEditingScene(null)} />
              </Modal>
            )}
          </div>
        )}

        {tab === 'characters' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-800">Персонажи</h2>
              <button onClick={() => { const n = characters.length + 1; setCharacters([...characters, { id: `char_${n}`, name: 'Новый', color: '#ffffff', bio: '', images: [{ tag: '', file: '' }] }]); setEditingChar(characters.length); }} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">+ Добавить</button>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {characters.map((ch, i) => (
                <div key={i} className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  {ch.icon ? (
                    <img src={`/api/game-asset?path=${encodeURIComponent(ch.icon)}`} alt="" className="h-12 w-12 rounded-lg object-cover" onError={e => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling?.classList.remove('hidden'); }} />
                  ) : null}
                  <div className={`h-12 w-12 shrink-0 rounded-lg ${ch.icon ? 'hidden' : ''}`} style={{ backgroundColor: ch.color || '#888' }} />
                  <div className="flex-1">
                    <p className="font-medium text-slate-800">{ch.name || '—'}</p>
                    <p className="text-sm text-slate-500">{ch.id} · {(ch.images || []).length} картинок</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setEditingChar(i)} className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-medium hover:bg-slate-200">Редактировать</button>
                    <button onClick={() => { if (confirm('Удалить?')) { setCharacters(characters.filter((_, j) => j !== i)); setEditingChar(null); } }} className="rounded-lg bg-red-50 px-3 py-1.5 text-sm text-red-600 hover:bg-red-100">×</button>
                  </div>
                </div>
              ))}
            </div>
            {editingChar !== null && characters[editingChar] && (
              <Modal onClose={() => setEditingChar(null)} size="lg">
                <CharacterEditor ch={characters[editingChar]} onUpload={uploadFile} onChange={c => { const arr = [...characters]; arr[editingChar] = c; setCharacters(arr); }} onClose={() => setEditingChar(null)} />
              </Modal>
            )}
          </div>
        )}

        {tab === 'backgrounds' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-800">Фоны</h2>
              <button onClick={() => { setBackgrounds([...backgrounds, { id: `bg_new_${backgrounds.length + 1}`, file: '', color: '#333333' }]); setModal({ type: 'bg', idx: backgrounds.length }); }} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">+ Добавить</button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {backgrounds.map((bg, i) => (
                <div key={i} className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  {bg.file ? (
                    <div className="relative h-14 w-20 shrink-0">
                      {bg.animated ? (
                        <video src={`/api/game-asset?path=${encodeURIComponent(bg.file)}`} className="h-full w-full rounded-lg object-cover" muted loop autoPlay playsInline />
                      ) : (
                        <img src={`/api/game-asset?path=${encodeURIComponent(bg.file)}`} alt="" className="h-full w-full rounded-lg object-cover" onError={e => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling?.classList.remove('hidden'); }} />
                      )}
                      <div className={`h-14 w-20 rounded-lg bg-slate-400 ${bg.file ? 'hidden' : ''}`} />
                    </div>
                  ) : null}
                  <div className={`h-14 w-20 shrink-0 rounded-lg ${bg.file ? 'hidden' : ''}`} style={{ backgroundColor: bg.color || '#333' }} />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-800">{bg.id} {bg.animated ? '🎬' : ''}</p>
                    <p className="text-sm text-slate-500">{bg.file || '(цвет)'}</p>
                  </div>
                  <button onClick={() => setModal({ type: 'bg', idx: i })} className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm hover:bg-slate-200">Ред</button>
                  <button onClick={() => { if (confirm('Удалить?')) setBackgrounds(backgrounds.filter((_, j) => j !== i)); }} className="rounded-lg bg-red-50 px-2 py-1.5 text-red-600 hover:bg-red-100">×</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'settings' && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-slate-800">Настройки игры</h2>
            <div className="space-y-6">
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="mb-4 font-medium text-slate-700">Переменные игрока</h3>
                <p className="mb-4 text-sm text-slate-600">Задайте переменные, которые будут запрашиваться в начале игры (имя, возраст и т.д.). Используйте [player_name] в диалогах.</p>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <input type="checkbox" id="ask_name" checked={settings.ask_name} onChange={e => setSettings({ ...settings, ask_name: e.target.checked })} className="h-4 w-4 rounded border-slate-300" />
                    <label htmlFor="ask_name" className="text-sm font-medium text-slate-700">Спрашивать переменные в начале</label>
                  </div>
                  {(settings.custom_variables ?? [{ id: 'player_name', prompt: 'Как тебя зовут?', default: 'Алексей', maxLength: 20 }]).map((v, i) => (
                    <div key={i} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-600">Переменная {i + 1}</span>
                        <button type="button" onClick={() => setSettings({ ...settings, custom_variables: (settings.custom_variables ?? [{ id: 'player_name', prompt: 'Как тебя зовут?', default: 'Алексей', maxLength: 20 }]).filter((_, j) => j !== i) })} className="text-red-600 hover:text-red-700 text-sm">× Удалить</button>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-0.5 block text-xs text-slate-600">ID (для кода: store.{v.id})</label>
                          <input type="text" value={v.id} onChange={e => { const arr = [...(settings.custom_variables ?? [])]; arr[i] = { ...arr[i], id: e.target.value }; setSettings({ ...settings, custom_variables: arr }); }} placeholder="player_name" className="w-full rounded border border-slate-300 px-2 py-1.5 text-sm" />
                        </div>
                        <div>
                          <label className="mb-0.5 block text-xs text-slate-600">Текст вопроса</label>
                          <input type="text" value={v.prompt} onChange={e => { const arr = [...(settings.custom_variables ?? [])]; arr[i] = { ...arr[i], prompt: e.target.value }; setSettings({ ...settings, custom_variables: arr }); }} placeholder="Как тебя зовут?" className="w-full rounded border border-slate-300 px-2 py-1.5 text-sm" />
                        </div>
                        <div>
                          <label className="mb-0.5 block text-xs text-slate-600">Значение по умолчанию</label>
                          <input type="text" value={v.default} onChange={e => { const arr = [...(settings.custom_variables ?? [])]; arr[i] = { ...arr[i], default: e.target.value }; setSettings({ ...settings, custom_variables: arr }); }} placeholder="Алексей" className="w-full rounded border border-slate-300 px-2 py-1.5 text-sm" />
                        </div>
                        <div>
                          <label className="mb-0.5 block text-xs text-slate-600">Макс. длина</label>
                          <input type="number" min={5} max={50} value={v.maxLength} onChange={e => { const arr = [...(settings.custom_variables ?? [])]; arr[i] = { ...arr[i], maxLength: parseInt(e.target.value) || 20 }; setSettings({ ...settings, custom_variables: arr }); }} className="w-full rounded border border-slate-300 px-2 py-1.5 text-sm" />
                        </div>
                      </div>
                    </div>
                  ))}
                  <button type="button" onClick={() => { const vars = settings.custom_variables ?? [{ id: 'player_name', prompt: 'Как тебя зовут?', default: 'Алексей', maxLength: 20 }]; const n = vars.length + 1; setSettings({ ...settings, custom_variables: [...vars, { id: `var_${n}`, prompt: 'Введите значение', default: '', maxLength: 20 }] }); }} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                    + Добавить переменную
                  </button>
                </div>
                <div className="mt-4 rounded border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                  Для обратной совместимости: player_name используется как [player_name] в диалогах. Добавьте другие переменные (age, nickname) и используйте [age], [nickname] в тексте.
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="mb-4 font-medium text-slate-700">Заставка (логотип)</h3>
                <div className="flex flex-wrap items-center gap-4">
                  {settings.splash_logo ? (
                    <img src={`/api/game-asset?path=${encodeURIComponent(settings.splash_logo)}`} alt="" className="h-20 rounded-lg object-contain bg-slate-100" onError={e => e.currentTarget.style.display = 'none'} />
                  ) : null}
                  <div className="flex-1 min-w-[200px] space-y-2">
                    <input type="text" value={settings.splash_logo ?? ''} onChange={e => setSettings({ ...settings, splash_logo: e.target.value })} placeholder="images/logo.png" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
                      Загрузить
                      <input type="file" accept="image/*" className="hidden" onChange={async e => {
                        const f = e.target.files?.[0];
                        if (f) {
                          try {
                            setStatus('Загрузка лого...');
                            const p = await uploadFile(f, '', 'splash_logo' + (f.name.match(/\.[a-z]+$/i)?.[0] || '.png'));
                            setSettings({ ...settings, splash_logo: p });
                            setStatus('');
                          } catch (err) {
                            setStatus('Ошибка: ' + (err instanceof Error ? err.message : String(err)));
                          }
                          e.target.value = '';
                        }
                      }} />
                    </label>
                  </div>
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="mb-4 font-medium text-slate-700">Главное меню</h3>
                <div className="space-y-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-600">Заголовок</label>
                    <input type="text" value={settings.menu_title ?? ''} onChange={e => setSettings({ ...settings, menu_title: e.target.value })} placeholder="ProjectXSchool" className="w-full rounded-lg border border-slate-300 px-3 py-2" />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-600">Подзаголовок</label>
                    <input type="text" value={settings.menu_subtitle ?? ''} onChange={e => setSettings({ ...settings, menu_subtitle: e.target.value })} placeholder="Академия Отношений" className="w-full rounded-lg border border-slate-300 px-3 py-2" />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-600">Фон главного меню</label>
                    <div className="flex gap-2">
                      <select value={settings.menu_background ?? ''} onChange={e => setSettings({ ...settings, menu_background: e.target.value })} className="flex-1 rounded-lg border border-slate-300 px-3 py-2">
                        <option value="">Тёмный (по умолчанию)</option>
                        {backgrounds.filter(bg => bg.file).map(bg => (
                          <option key={bg.id || bg.file} value={bg.file!}>{bg.id || bg.file || 'Фон'}</option>
                        ))}
                      </select>
                      {settings.menu_background ? (
                        <img src={`/api/game-asset?path=${encodeURIComponent(settings.menu_background)}`} alt="" className="h-10 w-16 rounded border border-slate-200 object-cover" onError={e => { e.currentTarget.style.display = 'none'; }} />
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs text-slate-500">Или загрузите свой фон — он появится в списке фонов</p>
                  </div>
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="mb-4 font-medium text-slate-700">Текст и шрифты</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-600">Цвет текста диалогов</label>
                    <ColorPicker value={settings.text_color ?? '#ffffff'} onChange={v => setSettings({ ...settings, text_color: v })} />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-600">Размер текста</label>
                    <input type="number" min={14} max={36} value={settings.text_size ?? 24} onChange={e => setSettings({ ...settings, text_size: parseInt(e.target.value) || 24 })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-600">Цвет имени персонажа</label>
                    <ColorPicker value={settings.name_text_color ?? '#ffffff'} onChange={v => setSettings({ ...settings, name_text_color: v })} />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-600">Размер имени</label>
                    <input type="number" min={18} max={36} value={settings.name_text_size ?? 26} onChange={e => setSettings({ ...settings, name_text_size: parseInt(e.target.value) || 26 })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-600">Шрифт текста</label>
                    <select value={FONT_OPTIONS.some(f => f.value === settings.text_font) ? (settings.text_font ?? 'DejaVuSans.ttf') : '_other'} onChange={e => setSettings({ ...settings, text_font: e.target.value === '_other' ? (settings.text_font || 'DejaVuSans.ttf') : e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2">
                      {FONT_OPTIONS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
                      <option value="_other">Другой...</option>
                    </select>
                    {!FONT_OPTIONS.some(f => f.value === settings.text_font) && (
                      <input type="text" value={settings.text_font ?? ''} onChange={e => setSettings({ ...settings, text_font: e.target.value })} placeholder="DejaVuSans.ttf" className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5 text-sm" />
                    )}
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-600">Шрифт имени</label>
                    <select value={FONT_OPTIONS.some(f => f.value === settings.name_text_font) ? (settings.name_text_font ?? 'DejaVuSans-Bold.ttf') : '_other'} onChange={e => setSettings({ ...settings, name_text_font: e.target.value === '_other' ? (settings.name_text_font || 'DejaVuSans-Bold.ttf') : e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2">
                      {FONT_OPTIONS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
                      <option value="_other">Другой...</option>
                    </select>
                    {!FONT_OPTIONS.some(f => f.value === settings.name_text_font) && (
                      <input type="text" value={settings.name_text_font ?? ''} onChange={e => setSettings({ ...settings, name_text_font: e.target.value })} placeholder="DejaVuSans-Bold.ttf" className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5 text-sm" />
                    )}
                  </div>
                </div>
                <div className="mt-4 rounded-lg border border-slate-200 bg-slate-800/90 p-4">
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-400">Интерактивный предпросмотр</p>
                  <div className="space-y-2">
                    <p style={{ color: settings.name_text_color ?? '#ffffff', fontSize: (settings.name_text_size ?? 26) + 'px', fontWeight: 600, fontFamily: FONT_OPTIONS.find(f => f.value === settings.name_text_font)?.web ?? 'DejaVu Sans, sans-serif' }}>
                      Елена
                    </p>
                    <p style={{ color: settings.text_color ?? '#ffffff', fontSize: (settings.text_size ?? 24) + 'px', fontFamily: FONT_OPTIONS.find(f => f.value === settings.text_font)?.web ?? 'DejaVu Sans, sans-serif' }}>
                      Привет! Как твои дела? Текст диалога будет отображаться таким образом.
                    </p>
                  </div>
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="mb-4 font-medium text-slate-700">Эффекты кнопок и выбора</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <ColorPicker label="Фон при наведении (кнопки)" value={settings.button_hover_background ?? '#50ffffff'} onChange={v => setSettings({ ...settings, button_hover_background: v })} />
                  <ColorPicker label="Цвет при наведении" value={settings.button_hover_color ?? '#ffffff'} onChange={v => setSettings({ ...settings, button_hover_color: v })} />
                  <ColorPicker label="Цвет выбранной кнопки" value={settings.button_selected_color ?? '#c8ffc8'} onChange={v => setSettings({ ...settings, button_selected_color: v })} />
                  <ColorPicker label="Фон при наведении (выборы)" value={settings.choice_hover_background ?? '#50ffffff'} onChange={v => setSettings({ ...settings, choice_hover_background: v })} />
                </div>
                <div className="mt-4 space-y-3">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Предпросмотр</p>
                  <div className="flex flex-wrap gap-3">
                    <button type="button" className="group rounded-lg border border-slate-300 bg-transparent px-5 py-2.5 text-slate-700 transition" style={{ ['--hover-bg' as string]: settings.button_hover_background ?? '#50ffffff' }} onMouseEnter={e => { e.currentTarget.style.background = settings.button_hover_background ?? '#50ffffff'; e.currentTarget.style.color = settings.button_hover_color ?? '#ffffff'; }} onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = ''; }}>
                      Кнопка (наведи)
                    </button>
                    <button type="button" className="rounded-lg border px-5 py-2.5 transition" style={{ background: settings.button_hover_background ?? '#50ffffff', color: settings.button_hover_color ?? '#ffffff' }}>
                      Выбранная
                    </button>
                    <button type="button" className="group rounded-lg border border-slate-300 bg-slate-100 px-5 py-2.5 text-slate-700 transition hover:bg-opacity-80" style={{ ['--choice-hover' as string]: settings.choice_hover_background ?? '#50ffffff' }} onMouseEnter={e => { e.currentTarget.style.background = settings.choice_hover_background ?? '#50ffffff'; }} onMouseLeave={e => { e.currentTarget.style.background = ''; }}>
                      Выбор (наведи)
                    </button>
                  </div>
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="mb-4 font-medium text-slate-700">Персонажи на сцене</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-600">Позиция по умолчанию</label>
                    <select value={settings.sprite_position_default ?? 'center'} onChange={e => setSettings({ ...settings, sprite_position_default: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2">
                      <option value="left">Слева</option>
                      <option value="center">По центру</option>
                      <option value="right">Справа</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-600">Эффект появления</label>
                    <select value={settings.sprite_effect ?? 'none'} onChange={e => setSettings({ ...settings, sprite_effect: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2">
                      <option value="none">Без эффекта</option>
                      <option value="fade">Плавное появление</option>
                      <option value="zoom">Увеличение</option>
                    </select>
                  </div>
                </div>
                <div className="mt-4">
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Предпросмотр позиции и эффекта</p>
                  <SpriteEffectPreview position={settings.sprite_position_default ?? 'center'} effect={settings.sprite_effect ?? 'none'} />
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="mb-4 font-medium text-slate-700">Конфигурация проекта (Ren&apos;Py config)</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-600">Имя игры (config.name)</label>
                    <input type="text" value={settings.config_name ?? 'ProjectXSchool'} onChange={e => setSettings({ ...settings, config_name: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-600">Версия (config.version)</label>
                    <input type="text" value={settings.config_version ?? '0.1.0'} onChange={e => setSettings({ ...settings, config_version: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-sm font-medium text-slate-600">Заголовок окна (config.window_title)</label>
                    <input type="text" value={settings.config_window_title ?? ''} onChange={e => setSettings({ ...settings, config_window_title: e.target.value })} placeholder="ProjectXSchool - Академия Отношений" className="w-full rounded-lg border border-slate-300 px-3 py-2" />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-600">Иконка окна (путь к PNG)</label>
                    <input type="text" value={settings.config_window_icon ?? ''} onChange={e => setSettings({ ...settings, config_window_icon: e.target.value })} placeholder="images/icon.png" className="w-full rounded-lg border border-slate-300 px-3 py-2" />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-600">Ширина экрана</label>
                    <input type="number" min={400} max={3840} value={settings.config_screen_width ?? 1280} onChange={e => setSettings({ ...settings, config_screen_width: parseInt(e.target.value) || 1280 })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-600">Высота экрана</label>
                    <input type="number" min={300} max={2160} value={settings.config_screen_height ?? 720} onChange={e => setSettings({ ...settings, config_screen_height: parseInt(e.target.value) || 720 })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
                  </div>
                  <div className="sm:col-span-2">
                    <ColorPicker label="Основной фон (за всеми картинками, полосы letterbox)" value={settings.config_gl_clear_color ?? '#000000'} onChange={v => setSettings({ ...settings, config_gl_clear_color: v })} />
                    <p className="mt-1 text-xs text-slate-500">Отображается за фонами сцен, в полосах при другом соотношении сторон экрана</p>
                  </div>
                  <div className="flex flex-wrap gap-4 items-center">
                    <label className="inline-flex items-center gap-2"><input type="checkbox" checked={settings.config_rollback_enabled !== false} onChange={e => setSettings({ ...settings, config_rollback_enabled: e.target.checked })} /> Откат (rollback)</label>
                    <label className="inline-flex items-center gap-2"><input type="checkbox" checked={settings.config_allow_skipping !== false} onChange={e => setSettings({ ...settings, config_allow_skipping: e.target.checked })} /> Пропуск</label>
                    <label className="inline-flex items-center gap-2"><input type="checkbox" checked={settings.config_has_autosave === true} onChange={e => setSettings({ ...settings, config_has_autosave: e.target.checked })} /> Автосохранение</label>
                    <label className="inline-flex items-center gap-2"><input type="checkbox" checked={settings.config_has_voice === true} onChange={e => setSettings({ ...settings, config_has_voice: e.target.checked })} /> Голос</label>
                  </div>
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="mb-4 font-medium text-slate-700">Переходы (transitions)</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-600">scene_transition</label>
                    <select value={settings.config_scene_transition ?? 'dissolve'} onChange={e => setSettings({ ...settings, config_scene_transition: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2">
                      <option value="dissolve">dissolve</option><option value="fade">fade</option><option value="none">none</option><option value="pixellate">pixellate</option><option value="move">move</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-600">enter_transition</label>
                    <select value={settings.config_enter_transition ?? 'dissolve'} onChange={e => setSettings({ ...settings, config_enter_transition: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2">
                      <option value="dissolve">dissolve</option><option value="fade">fade</option><option value="none">none</option><option value="pixellate">pixellate</option><option value="move">move</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-600">exit_transition</label>
                    <select value={settings.config_exit_transition ?? 'dissolve'} onChange={e => setSettings({ ...settings, config_exit_transition: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2">
                      <option value="dissolve">dissolve</option><option value="fade">fade</option><option value="none">none</option><option value="pixellate">pixellate</option><option value="move">move</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-600">after_game_transition</label>
                    <select value={settings.config_after_game_transition ?? 'dissolve'} onChange={e => setSettings({ ...settings, config_after_game_transition: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2">
                      <option value="dissolve">dissolve</option><option value="fade">fade</option><option value="none">none</option><option value="pixellate">pixellate</option><option value="move">move</option>
                    </select>
                  </div>
                </div>
                <div className="mt-4 rounded-lg border border-slate-200 bg-slate-100 p-4">
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Предпросмотр анимации</p>
                  <div className="mb-2 flex flex-wrap gap-2">
                    {(['config_scene_transition', 'config_enter_transition', 'config_exit_transition', 'config_after_game_transition'] as const).map(k => (
                      <button key={k} type="button" onClick={() => setPreviewTransitionKey(k)} className={`rounded px-2 py-1 text-xs ${previewTransitionKey === k ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'}`}>
                        {k.replace('config_', '').replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                  <TransitionPreview transition={String(settings[previewTransitionKey] ?? 'dissolve')} />
                  <p className="mt-2 text-xs text-slate-500">Нажмите кнопку несколько раз. dissolve · fade · pixellate · move</p>
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="mb-4 font-medium text-slate-700">История диалогов</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-600">Длина истории (записей)</label>
                    <input type="number" min={0} max={1000} value={settings.config_history_length ?? 250} onChange={e => setSettings({ ...settings, config_history_length: parseInt(e.target.value) || 250 })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
                  </div>
                  <div className="flex items-center">
                    <label className="inline-flex items-center gap-2"><input type="checkbox" checked={settings.config_history_current_dialogue !== false} onChange={e => setSettings({ ...settings, config_history_current_dialogue: e.target.checked })} /> Текущий диалог в истории</label>
                  </div>
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="mb-4 font-medium text-slate-700">Preferences по умолчанию</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-600">Скорость текста (cps, 0=мгновенно)</label>
                    <input type="number" min={0} max={100} value={settings.preference_text_cps_default ?? 0} onChange={e => setSettings({ ...settings, preference_text_cps_default: parseInt(e.target.value) || 0 })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-600">Автопрокрутка (сек)</label>
                    <input type="number" min={0} max={60} value={settings.preference_afm_time_default ?? 15} onChange={e => setSettings({ ...settings, preference_afm_time_default: parseInt(e.target.value) || 15 })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-600">Переходы (2=все, 0=выкл)</label>
                    <input type="number" min={0} max={2} value={settings.preference_transitions_default ?? 2} onChange={e => setSettings({ ...settings, preference_transitions_default: parseInt(e.target.value) || 2 })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
                  </div>
                  <div className="flex items-center">
                    <label className="inline-flex items-center gap-2"><input type="checkbox" checked={settings.preference_skip_unseen_default === true} onChange={e => setSettings({ ...settings, preference_skip_unseen_default: e.target.checked })} /> Пропускать непрочитанное</label>
                  </div>
                </div>
                <div className="mt-4 space-y-4">
                  <div>
                    <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Анимация скорости текста</p>
                    <TextSpeedPreview cps={settings.preference_text_cps_default ?? 0} />
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
                    <p>Автопрокрутка: через {(settings.preference_afm_time_default ?? 15)} сек</p>
                    <p>Переходы: {(settings.preference_transitions_default ?? 2) === 2 ? 'все' : (settings.preference_transitions_default ?? 2) === 1 ? 'частично' : 'выкл'}</p>
                    <p>Пропуск: {settings.preference_skip_unseen_default ? 'всё' : 'прочитанное'}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'gallery' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-800">Галерея</h2>
              <div className="flex gap-2">
                <label className="cursor-pointer rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">
                  + Добавить изображение
                  <input type="file" accept="image/*" className="hidden" onChange={async e => {
                    const f = e.target.files?.[0];
                    if (f) {
                      try {
                        setStatus('Загрузка...');
                        const ext = f.name.match(/\.[a-z]+$/i)?.[0] || '.png';
                        const name = `gallery_${Date.now()}${ext}`;
                        const p = await uploadFile(f, 'gallery', name);
                        const tag = `gallery_${gallery.length + 1}`;
                        setGallery([...gallery, { id: tag, image: tag, condition: 'persistent.beaten', file: p }]);
                        setModal({ type: 'gal', idx: gallery.length });
                        setStatus('');
                      } catch (err) {
                        setStatus('Ошибка: ' + (err instanceof Error ? err.message : String(err)));
                      }
                      e.target.value = '';
                    }
                  }} />
                </label>
                <button onClick={() => { setGallery([...gallery, { id: 'new', image: 'elena happy', condition: 'persistent.beaten' }]); setModal({ type: 'gal', idx: gallery.length }); }} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">+ Добавить (тег)</button>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.map((g, i) => {
                const fileSrc = g.file ? `/api/game-asset?path=${encodeURIComponent(g.file)}` : null;
                const tagImg = !fileSrc && g.image ? characters.flatMap(c => c.images || []).find(im => im.tag === g.image) : null;
                const src = fileSrc || (tagImg?.file ? `/api/game-asset?path=${encodeURIComponent(tagImg.file)}` : null);
                return (
                  <div key={i} className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="relative aspect-video bg-slate-100">
                      {src ? (
                        <img src={src} alt="" className="h-full w-full object-contain" onError={e => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling?.classList.remove('hidden'); }} />
                      ) : null}
                      <div className={`absolute inset-0 flex items-center justify-center bg-slate-200 text-slate-500 text-sm ${src ? 'hidden' : ''}`}>Нет превью</div>
                    </div>
                    <div className="p-3">
                      <p className="font-medium text-slate-800">{g.id} → {g.image}</p>
                      <p className="text-xs text-slate-500">{g.condition}{g.sceneId ? ` · Сцена: ${g.sceneId}` : ''}</p>
                      <div className="mt-2 flex gap-2">
                        <button onClick={() => setModal({ type: 'gal', idx: i })} className="rounded bg-slate-100 px-2 py-1 text-xs hover:bg-slate-200">Редактировать</button>
                        <button onClick={() => { if (confirm('Удалить?')) setGallery(gallery.filter((_, j) => j !== i)); }} className="rounded bg-red-50 px-2 py-1 text-xs text-red-600 hover:bg-red-100">×</button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {modal?.type === 'bg' && backgrounds[modal.idx] && (
        <Modal onClose={() => setModal(null)}>
          <h3 className="mb-4 text-lg font-semibold">Редактировать фон</h3>
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-600">ID</label>
              <input type="text" value={backgrounds[modal.idx].id ?? ''} onChange={e => { const b = [...backgrounds]; b[modal.idx] = { ...b[modal.idx], id: e.target.value }; setBackgrounds(b); }} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="bg_animated" checked={backgrounds[modal.idx].animated === true} onChange={e => { const b = [...backgrounds]; b[modal.idx] = { ...b[modal.idx], animated: e.target.checked }; setBackgrounds(b); }} className="h-4 w-4" />
              <label htmlFor="bg_animated" className="text-sm font-medium text-slate-600">Анимированный (видео WebM/OGV)</label>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-600">Цвет</label>
              <input type="text" value={backgrounds[modal.idx].color ?? ''} onChange={e => { const b = [...backgrounds]; b[modal.idx] = { ...b[modal.idx], color: e.target.value }; setBackgrounds(b); }} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-600">Изображение / видео</label>
              <div className="flex gap-2">
                <input type="text" value={backgrounds[modal.idx].file ?? ''} onChange={e => { const b = [...backgrounds]; b[modal.idx] = { ...b[modal.idx], file: e.target.value }; setBackgrounds(b); }} placeholder="images/bg.png или загрузите" className="flex-1 rounded-lg border border-slate-300 px-3 py-2" />
                <label className="cursor-pointer rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
                  Загрузить
                  <input
                    type="file"
                    accept="image/*,video/webm,video/ogg,video/ogv"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      try {
                        setStatus('Загрузка...');
                        const bg = backgrounds[modal.idx];
                        const ext = f.name.match(/\.[a-z]+$/i)?.[0] || '.png';
                        const idSlug = (bg.id || 'bg').replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_-]/g, '') || 'bg';
                        const p = await uploadFile(f, 'backgrounds', `${idSlug}${ext}`);
                        const isVideo = /\.(webm|ogv|ogg)$/i.test(f.name);
                        const b = [...backgrounds];
                        b[modal.idx] = { ...b[modal.idx], file: p, animated: isVideo };
                        setBackgrounds(b);
                        setStatus('');
                      } catch (err) {
                        setStatus('Ошибка: ' + (err instanceof Error ? err.message : String(err)));
                      }
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
            </div>
            <button onClick={() => setModal(null)} className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">Готово</button>
          </div>
        </Modal>
      )}

      {modal?.type === 'gal' && gallery[modal.idx] && (
        <Modal onClose={() => setModal(null)}>
          <h3 className="mb-4 text-lg font-semibold">Элемент галереи</h3>
          <div className="space-y-4">
            {gallery[modal.idx].file || (() => { const im = characters.flatMap(c => c.images || []).find(i => i.tag === gallery[modal.idx].image); return im?.file; })() ? (
              <div className="rounded-lg border border-slate-200 p-2">
                <img src={gallery[modal.idx].file ? `/api/game-asset?path=${encodeURIComponent(gallery[modal.idx].file!)}` : (() => { const im = characters.flatMap(c => c.images || []).find(i => i.tag === gallery[modal.idx].image); return im?.file ? `/api/game-asset?path=${encodeURIComponent(im.file)}` : ''; })()} alt="" className="max-h-48 rounded object-contain" />
              </div>
            ) : null}
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-600">ID кнопки</label>
              <input type="text" value={gallery[modal.idx].id ?? ''} onChange={e => { const g = [...gallery]; g[modal.idx] = { ...g[modal.idx], id: e.target.value }; setGallery(g); }} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-600">Тег изображения (elena happy, gallery_1)</label>
              <input type="text" value={gallery[modal.idx].image ?? ''} onChange={e => { const g = [...gallery]; g[modal.idx] = { ...g[modal.idx], image: e.target.value }; setGallery(g); }} className="w-full rounded-lg border border-slate-300 px-3 py-2" placeholder="elena happy" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-600">Файл (если загружен отдельно)</label>
              <div className="flex gap-2">
                <input type="text" value={gallery[modal.idx].file ?? ''} onChange={e => { const g = [...gallery]; g[modal.idx] = { ...g[modal.idx], file: e.target.value }; setGallery(g); }} placeholder="images/gallery/xxx.png" className="flex-1 rounded-lg border border-slate-300 px-3 py-2" />
                <label className="cursor-pointer rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-medium hover:bg-slate-100">
                  Выбрать файл
                  <input type="file" accept="image/*" className="hidden" onChange={async e => {
                    const f = e.target.files?.[0];
                    if (f) {
                      try {
                        const ext = f.name.match(/\.[a-z]+$/i)?.[0] || '.png';
                        const p = await uploadFile(f, 'gallery', `gallery_${modal.idx}${ext}`);
                        const g = [...gallery]; g[modal.idx] = { ...g[modal.idx], file: p, image: g[modal.idx].image || `gallery_${modal.idx}` }; setGallery(g);
                      } catch (err) { setStatus('Ошибка загрузки'); }
                      e.target.value = '';
                    }
                  }} />
                </label>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-600">Привязать к сцене (ID)</label>
              <select value={gallery[modal.idx].sceneId ?? ''} onChange={e => { const g = [...gallery]; g[modal.idx] = { ...g[modal.idx], sceneId: e.target.value || undefined }; setGallery(g); }} className="w-full rounded-lg border border-slate-300 px-3 py-2">
                <option value="">— не привязано —</option>
                {story.scenes?.map(s => <option key={s.id} value={s.id}>{s.id}</option>) ?? []}
              </select>
              <p className="mt-1 text-xs text-slate-500">Условие разблокировки задайте ниже (например persistent.flag_scene_X)</p>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-600">Условие разблокировки</label>
              <input type="text" value={gallery[modal.idx].condition ?? ''} onChange={e => { const g = [...gallery]; g[modal.idx] = { ...g[modal.idx], condition: e.target.value }; setGallery(g); }} className="w-full rounded-lg border border-slate-300 px-3 py-2" placeholder="persistent.beaten" />
            </div>
            <button onClick={() => setModal(null)} className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">Готово</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Modal({ children, onClose, size }: { children: React.ReactNode; onClose: () => void; size?: 'sm' | 'lg' }) {
  const innerClass = size === 'lg' ? 'max-h-[90vh] w-full max-w-3xl overflow-auto rounded-2xl bg-white p-6 shadow-xl' : 'max-h-[90vh] w-full max-w-md overflow-auto rounded-2xl bg-white p-6 shadow-xl';
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className={innerClass} onClick={e => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

function SceneEditor({ scene, scenes, speakers, sceneIds, backgrounds, characters, onUploadMusic, onChange, onClose }: {
  scene: Scene; scenes: Scene[]; speakers: string[]; sceneIds: string[]; backgrounds: Background[]; characters: Character[];
  onUploadMusic: (file: File) => Promise<string>;
  onChange: (s: Scene) => void; onClose: () => void;
}) {
  const update = (f: Partial<Scene>) => onChange({ ...scene, ...f });
  const updateDialogue = (i: number, f: Partial<Dialogue>) => { const d = [...(scene.dialogues || [])]; d[i] = { ...d[i], ...f }; update({ dialogues: d }); };
  const updateChoice = (i: number, f: Partial<{ text: string; next: string; effects: Record<string, unknown> }>) => { const c = [...(scene.choices || [])]; c[i] = { ...c[i], ...f }; update({ choices: c }); };
  const bgIds = backgrounds.map(b => b.id);
  const bgValue = bgIds.includes(scene.background) ? scene.background : (scene.background || '');
  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-800">Редактирование сцены</h3>
        <button onClick={onClose} className="text-slate-500 hover:text-slate-700">Закрыть</button>
      </div>
      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-600">ID сцены</label>
          <input type="text" value={scene.id} onChange={e => update({ id: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-600">Фон</label>
          <select value={bgValue} onChange={e => update({ background: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2">
            <option value="">— выбрать —</option>
            {backgrounds.map(b => <option key={b.id} value={b.id}>{b.id}</option>)}
            {!bgIds.includes(scene.background || '') && scene.background && <option value={scene.background}>{scene.background}</option>}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-600">Переход сцены</label>
          <select value={scene.scene_transition ?? ''} onChange={e => update({ scene_transition: e.target.value || undefined })} className="w-full rounded-lg border border-slate-300 px-3 py-2">
            <option value="">— по умолчанию —</option>
            <option value="dissolve">dissolve</option>
            <option value="fade">fade</option>
            <option value="none">none</option>
            <option value="pixellate">pixellate</option>
            <option value="move">move</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-600">Музыка</label>
          <div className="flex gap-2">
            <input type="text" value={scene.music} onChange={e => update({ music: e.target.value })} placeholder="audio/theme.ogg" className="flex-1 rounded-lg border border-slate-300 px-3 py-2" />
            <label className="cursor-pointer shrink-0 rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
              Загрузить
              <input type="file" accept="audio/*" className="hidden" onChange={async e => {
                const f = e.target.files?.[0];
                if (f) {
                  try {
                    const p = await onUploadMusic(f);
                    update({ music: p });
                  } catch (err) {
                    console.error(err);
                  }
                  e.target.value = '';
                }
              }} />
            </label>
          </div>
        </div>
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-sm font-medium text-slate-600">Диалоги</label>
            <button onClick={() => update({ dialogues: [...(scene.dialogues || []), { speaker: 'narrator', text: '' }] })} className="rounded bg-slate-100 px-2 py-1 text-xs hover:bg-slate-200">+ Фраза</button>
          </div>
          <div className="space-y-2">
            {(scene.dialogues || []).map((d, i) => (
              <div key={i} className="flex flex-wrap gap-2 items-center">
                <select value={d.speaker} onChange={e => updateDialogue(i, { speaker: e.target.value })} className="w-36 rounded-lg border border-slate-300 px-2 py-1.5 text-sm">
                  {speakers.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <select value={d.sprite ?? ''} onChange={e => updateDialogue(i, { sprite: e.target.value || undefined })} className="w-36 rounded-lg border border-slate-300 px-2 py-1.5 text-sm" title="Поза (спрайт)">
                  <option value="">— поза —</option>
                  {characters.flatMap(ch => (ch.images || []).filter(img => img.file).map(img => img.tag)).filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).map(tag => (
                    <option key={tag} value={tag}>{tag}</option>
                  ))}
                </select>
                <select value={d.position ?? ''} onChange={e => updateDialogue(i, { position: (e.target.value || undefined) as 'left'|'center'|'right' | undefined })} className="w-24 rounded-lg border border-slate-300 px-2 py-1.5 text-sm" title="Позиция на экране">
                  <option value="">— позиция —</option>
                  <option value="left">Слева</option>
                  <option value="center">Центр</option>
                  <option value="right">Справа</option>
                </select>
                <input type="text" value={d.text} onChange={e => updateDialogue(i, { text: e.target.value })} placeholder="Текст" className="flex-1 min-w-[120px] rounded-lg border border-slate-300 px-2 py-1.5 text-sm" />
                <select value={d.change_background ?? ''} onChange={e => updateDialogue(i, { change_background: e.target.value || undefined })} className="w-36 rounded-lg border border-slate-300 px-2 py-1.5 text-sm" title="Сменить фон после этой фразы">
                  <option value="">— без смены фона —</option>
                  {backgrounds.map(b => <option key={b.id} value={b.id}>{b.id}</option>)}
                  {d.change_background && !backgrounds.some(b => b.id === d.change_background) && <option value={d.change_background}>{d.change_background}</option>}
                </select>
                <button onClick={() => update({ dialogues: scene.dialogues?.filter((_, j) => j !== i) || [] })} className="text-red-500 hover:text-red-700">×</button>
              </div>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-sm font-medium text-slate-600">Выборы</label>
            <button onClick={() => update({ choices: [...(scene.choices || []), { text: '', next: '', effects: {} }] })} className="rounded bg-slate-100 px-2 py-1 text-xs hover:bg-slate-200">+ Выбор</button>
          </div>
          <div className="space-y-2">
            {(scene.choices || []).map((c, i) => (
              <div key={i} className="flex flex-wrap gap-2">
                <input type="text" value={c.text} onChange={e => updateChoice(i, { text: e.target.value })} placeholder="Текст" className="min-w-[200px] flex-1 rounded-lg border border-slate-300 px-2 py-1.5 text-sm" />
                <select value={c.next} onChange={e => updateChoice(i, { next: e.target.value })} className="w-36 rounded-lg border border-slate-300 px-2 py-1.5 text-sm">
                  <option value="">— сцена —</option>
                  {sceneIds.map(id => <option key={id} value={id}>{id}</option>)}
                </select>
                <input type="text" value={JSON.stringify(c.effects || {})} onChange={e => { try { updateChoice(i, { effects: JSON.parse(e.target.value || '{}') }); } catch {} }} placeholder='{"key":1}' className="w-32 rounded-lg border border-slate-300 px-2 py-1.5 text-xs" />
                <button onClick={() => update({ choices: scene.choices?.filter((_, j) => j !== i) || [] })} className="text-red-500 hover:text-red-700">×</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function CharacterEditor({ ch, onUpload, onChange, onClose }: { ch: Character; onUpload: (file: File, subdir?: string, targetName?: string) => Promise<string>; onChange: (c: Character) => void; onClose: () => void }) {
  const [uploadError, setUploadError] = useState('');
  const update = (f: Partial<Character>) => onChange({ ...ch, ...f });
  const updateImg = (i: number, f: Partial<{ tag: string; file: string }>) => { const imgs = [...(ch.images || [])]; imgs[i] = { ...imgs[i], ...f }; update({ images: imgs }); };
  const subdir = ch.id ? ch.id.replace(/\s+/g, '_') : 'chars';
  const handleFileUpload = async (file: File, setPath: (p: string) => void, targetName?: string) => {
    setUploadError('');
    try {
      const p = await onUpload(file, subdir, targetName);
      setPath(p);
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : 'Ошибка загрузки');
    }
  };
  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-800">Редактирование персонажа</h3>
        <button onClick={onClose} className="text-slate-500 hover:text-slate-700">Закрыть</button>
      </div>
      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-600">Иконка (аватар)</label>
          <div className="flex items-center gap-3">
            {ch.icon ? (
              <img src={`/api/game-asset?path=${encodeURIComponent(ch.icon)}`} alt="" className="h-14 w-14 rounded-lg object-cover" onError={e => e.currentTarget.style.display = 'none'} />
            ) : (
              <div className="h-14 w-14 rounded-lg shrink-0" style={{ backgroundColor: ch.color || '#888' }} />
            )}
            <div className="flex gap-2">
              <label className="cursor-pointer rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
                Загрузить
                <input type="file" accept="image/*" className="hidden" onChange={async e => {
                  const f = e.target.files?.[0];
                  if (f) {
                    const ext = f.name.match(/\.[a-z]+$/i)?.[0] || '.png';
                    await handleFileUpload(f, p => update({ icon: p }), `icon${ext}`);
                  }
                  e.target.value = '';
                }} />
              </label>
              {ch.icon && <button type="button" onClick={() => update({ icon: '' })} className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 hover:bg-red-100">Удалить</button>}
            </div>
          </div>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-600">Имя</label>
          <input type="text" value={ch.name ?? ''} onChange={e => update({ name: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-600">ID</label>
          <input type="text" value={ch.id ?? ''} onChange={e => update({ id: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-600">Цвет</label>
          <input type="text" value={ch.color ?? ''} onChange={e => update({ color: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-600">Описание</label>
          <textarea value={ch.bio ?? ''} onChange={e => update({ bio: e.target.value })} rows={3} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
        </div>
        <div>
          <div className="mb-2 flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-slate-600">Позы в игре</label>
              <p className="text-xs text-slate-500">Изображения, которые показываются при диалогах этого персонажа. Тег = «{ch.id || 'id'} happy», «{ch.id || 'id'} neutral» и т.д.</p>
            </div>
            <button onClick={() => update({ images: [...(ch.images || []), { tag: ch.id ? `${ch.id} ` : '', file: '' }] })} className="rounded bg-emerald-100 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-200">+ Добавить позу</button>
          </div>
          {uploadError && <p className="mb-2 text-sm text-red-600">{uploadError}</p>}
          <div className="space-y-3">
            {(ch.images || []).map((img, i) => (
              <div key={i} className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50/50 p-3">
                <div className="relative shrink-0">
                  {img.file ? (
                    <img src={`/api/game-asset?path=${encodeURIComponent(img.file)}`} alt="" className="h-16 w-16 rounded-lg object-cover object-top" onError={e => { e.currentTarget.style.display = 'none'; const next = e.currentTarget.nextElementSibling; if (next) next.classList.remove('hidden'); }} />
                  ) : null}
                  <div className={`h-16 w-16 rounded-lg border-2 border-dashed border-slate-300 bg-slate-100 ${img.file ? 'hidden' : ''}`} />
                </div>
                <div className="min-w-0 flex-1 space-y-2">
                  <div>
                    <label className="mb-0.5 block text-xs font-medium text-slate-500">Тег (как в игре)</label>
                    <input type="text" value={img.tag ?? ''} onChange={e => updateImg(i, { tag: e.target.value })} placeholder={`${ch.id} happy`} className="w-full rounded border border-slate-300 px-2 py-1.5 text-sm" />
                  </div>
                  <div className="flex gap-2">
                    <input type="text" value={img.file ?? ''} onChange={e => updateImg(i, { file: e.target.value })} placeholder="Путь или загрузите файл" className="min-w-0 flex-1 rounded border border-slate-300 px-2 py-1.5 text-sm" />
                    <label className="cursor-pointer shrink-0 rounded border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                      Загрузить
                      <input type="file" accept="image/*" className="hidden" onChange={async e => {
                        const f = e.target.files?.[0];
                        if (f) {
                          const ext = f.name.match(/\.[a-z]+$/i)?.[0] || '.png';
                          const tagSlug = (img.tag || '').trim().replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_-]/g, '') || `pose_${i}`;
                          await handleFileUpload(f, p => updateImg(i, { file: p }), `${tagSlug}${ext}`);
                        }
                        e.target.value = '';
                      }} />
                    </label>
                    <button onClick={() => update({ images: ch.images?.filter((_, j) => j !== i) || [] })} className="shrink-0 rounded border border-red-200 bg-red-50 px-2 py-1.5 text-red-600 hover:bg-red-100">×</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
