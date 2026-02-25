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

function escapeRpy(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

async function generateConfig(settings: Record<string, unknown>) {
  const py: string[] = [
    '# -*- coding: utf-8 -*-',
    '# Config из админки — не редактировать вручную',
    '',
    'init 999 python:'
  ];
  const s = settings;
  if (s.config_name != null && String(s.config_name).trim()) py.push(`    config.name = ${JSON.stringify(String(s.config_name).trim())}`);
  if (s.config_version != null && String(s.config_version).trim()) py.push(`    config.version = ${JSON.stringify(String(s.config_version).trim())}`);
  if (s.config_window_title != null && String(s.config_window_title).trim()) py.push(`    config.window_title = ${JSON.stringify(String(s.config_window_title).trim())}`);
  if (s.config_window_icon != null && String(s.config_window_icon).trim()) py.push(`    config.window_icon = ${JSON.stringify(String(s.config_window_icon).trim())}`);
  const w = parseInt(String(s.config_screen_width || 0), 10);
  if (w >= 400 && w <= 3840) py.push(`    config.screen_width = ${w}`);
  const h = parseInt(String(s.config_screen_height || 0), 10);
  if (h >= 300 && h <= 2160) py.push(`    config.screen_height = ${h}`);
  const pyBool = (b: boolean) => b ? 'True' : 'False';
  if (typeof s.config_rollback_enabled === 'boolean') py.push(`    config.rollback_enabled = ${pyBool(s.config_rollback_enabled)}`);
  if (typeof s.config_allow_skipping === 'boolean') py.push(`    config.allow_skipping = ${pyBool(s.config_allow_skipping)}`);
  if (typeof s.config_has_autosave === 'boolean') py.push(`    config.has_autosave = ${pyBool(s.config_has_autosave)}`);
  if (typeof s.config_has_voice === 'boolean') py.push(`    config.has_voice = ${pyBool(s.config_has_voice)}`);
  if (s.config_gl_clear_color != null && /^#[0-9a-fA-F]{3,8}$/.test(String(s.config_gl_clear_color).trim())) py.push(`    config.gl_clear_color = ${JSON.stringify(String(s.config_gl_clear_color).trim())}`);
  const transMap: Record<string, string> = { dissolve: 'dissolve', fade: 'fade', none: 'None', pixellate: 'pixellate', move: 'move' };
  const getRpyTrans = (val: unknown) => {
    const v = String(val || '').trim().toLowerCase();
    if (!v) return null;
    return transMap[v] ?? `Dissolve(${parseFloat(String(val)) || 0.5})`;
  };
  const rpyScene = getRpyTrans(s.config_scene_transition);
  if (rpyScene) py.push(`    _scene_show_hide_transition = ${rpyScene}`);
  const rpyEnter = getRpyTrans(s.config_enter_transition);
  if (rpyEnter) py.push(`    config.enter_transition = ${rpyEnter}`);
  const rpyExit = getRpyTrans(s.config_exit_transition);
  if (rpyExit) py.push(`    config.exit_transition = ${rpyExit}`);
  const rpyAfterGame = getRpyTrans(s.config_after_game_transition);
  if (rpyAfterGame) py.push(`    config.end_game_transition = ${rpyAfterGame}`);
  if (typeof s.config_history_length === 'number' && s.config_history_length >= 0) py.push(`    config.history_length = ${s.config_history_length}`);
  if (typeof s.config_history_current_dialogue === 'boolean') py.push(`    config.history_current_dialogue = ${pyBool(s.config_history_current_dialogue)}`);

  const defaults: string[] = [];
  const prefCps = parseInt(String(s.preference_text_cps_default ?? 0), 10);
  if (!Number.isNaN(prefCps) && prefCps >= 0) defaults.push(`default preferences.text_cps = ${prefCps}`);
  const prefAfm = parseInt(String(s.preference_afm_time_default ?? 15), 10);
  if (!Number.isNaN(prefAfm) && prefAfm >= 0) defaults.push(`default preferences.afm_time = ${prefAfm}`);
  const prefTrans = parseInt(String(s.preference_transitions_default ?? 2), 10);
  if (!Number.isNaN(prefTrans) && prefTrans >= 0 && prefTrans <= 2) defaults.push(`default preferences.transitions = ${prefTrans}`);
  if (typeof s.preference_skip_unseen_default === 'boolean') defaults.push(`default preferences.skip_unseen = ${pyBool(s.preference_skip_unseen_default)}`);

  let content = py.length > 4 ? py.join('\n') + '\n' : '';
  if (defaults.length > 0) content += (content ? '\n' : '') + defaults.join('\n') + '\n';
  const outPath = path.join(GAME_DIR, 'config_admin_generated.rpy');
  await fs.writeFile(outPath, content || '# Config from admin - no overrides\n', 'utf-8');
}

export async function POST() {
  try {
    const backgrounds = (await loadJson('admin_backgrounds.json', [])) as { id?: string; file?: string; color?: string; animated?: boolean }[];
    const characters = (await loadJson('admin_characters.json', [])) as { color?: string; images?: { tag?: string; file?: string }[] }[];
    const gallery = (await loadJson('admin_gallery.json', [])) as { id?: string; image?: string; file?: string }[];
    const settings = (await loadJson('admin_settings.json', {})) as Record<string, unknown>;

    await generateConfig(settings);

    const lines: string[] = [
      '# -*- coding: utf-8 -*-',
      '# Автогенерация из админки при сохранении — не редактировать вручную',
      '',
      'init 998:',
      ''
    ];

    if (settings.splash_logo && String(settings.splash_logo).trim()) {
      lines.push(`    image splash_logo = Transform("${escapeRpy(String(settings.splash_logo).trim())}", fit="contain", xsize=config.screen_width, ysize=config.screen_height, xpos=0.5, ypos=0.5, xanchor=0.5, yanchor=0.5)`);
      lines.push('');
    }
    const menuBg = (settings.menu_background && String(settings.menu_background).trim()) ? String(settings.menu_background).trim() : '';
    if (menuBg) {
      lines.push(`    image menu_bg = Transform("${escapeRpy(menuBg)}", fit="cover", xsize=config.screen_width, ysize=config.screen_height, xpos=0, ypos=0, xanchor=0, yanchor=0)`);
    } else {
      lines.push(`    image menu_bg = Solid("#1a1a2e")`);
    }
    lines.push('');

    if (Array.isArray(backgrounds)) {
      for (const bg of backgrounds) {
        const name = (bg.id || '').trim();
        const file = (bg.file || '').trim();
        const color = (bg.color || '#333333').trim();
        const isVideo = bg.animated && (file.endsWith('.webm') || file.endsWith('.ogv') || file.endsWith('.ogg'));
        if (!name) continue;
        if (file) {
          if (isVideo) {
            const channel = `movie_${name.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]/g, '')}`;
            lines.push(`    image ${name.replace(/\s+/g, ' ')} = Movie(channel="${channel}", play="${escapeRpy(file)}", mask=None)`);
          } else {
            lines.push(`    image ${name.replace(/\s+/g, ' ')} = Transform("${escapeRpy(file)}", fit="cover", xsize=config.screen_width, ysize=config.screen_height, xpos=0, ypos=0, xanchor=0, yanchor=0)`);
          }
        } else {
          lines.push(`    image ${name.replace(/\s+/g, ' ')} = Solid("${color}")`);
        }
      }
      lines.push('');
    }
    if (Array.isArray(gallery)) {
      const seen = new Set<string>();
      for (const item of gallery) {
        const tag = (item.image || item.id || '').trim();
        const file = (item.file || '').trim();
        if (!tag || seen.has(tag)) continue;
        seen.add(tag);
        if (file) {
          lines.push(`    image ${tag.replace(/\s+/g, ' ')} = "${escapeRpy(file)}"`);
        }
      }
      if (gallery.some(g => g.file)) lines.push('');
    }

    if (Array.isArray(characters)) {
      const seen = new Set<string>();
      for (const ch of characters) {
        const color = (ch.color || '#888888').trim();
        for (const img of ch.images || []) {
          const tag = (img.tag || '').trim();
          const file = (img.file || '').trim();
          if (!tag || seen.has(tag)) continue;
          seen.add(tag);
          if (file) {
            lines.push(`    image ${tag} = Transform("${escapeRpy(file)}", ysize=600, fit="contain")`);
          } else {
            lines.push(`    image ${tag} = Solid("${color}")`);
          }
        }
      }
    }

    const content = lines.join('\n') + '\n';
    const outPath = path.join(GAME_DIR, 'images_admin_generated.rpy');
    await fs.writeFile(outPath, content, 'utf-8');
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 });
  }
}
