import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { DATA_DIR } from '../_paths';

const DEFAULT_SETTINGS: Record<string, unknown> = {
  ask_name: true,
  name_prompt_text: 'Как тебя зовут?',
  default_name: 'Алексей',
  name_max_length: 20,
  splash_logo: 'images/karakuli_logo.png',
  menu_title: 'ProjectXSchool',
  menu_subtitle: 'Академия Отношений',
  menu_background: '',
  text_color: '#ffffff',
  text_size: 24,
  name_text_color: '#ffffff',
  name_text_size: 26,
  text_font: 'DejaVuSans.ttf',
  name_text_font: 'DejaVuSans-Bold.ttf',
  button_hover_background: '#50ffffff',
  button_hover_color: '#ffffff',
  button_selected_color: '#c8ffc8',
  choice_hover_background: '#50ffffff',
  choice_hover_color: '#ffffff',
  sprite_position_default: 'center',
  sprite_effect: 'none',
  config_name: 'ProjectXSchool',
  config_version: '0.1.0',
  config_window_title: 'ProjectXSchool - Академия Отношений',
  config_window_icon: '',
  config_screen_width: 1280,
  config_screen_height: 720,
  config_rollback_enabled: true,
  config_allow_skipping: true,
  config_has_autosave: false,
  config_has_voice: false,
  config_gl_clear_color: '#000000',
  config_scene_transition: 'dissolve',
  config_enter_transition: 'dissolve',
  config_exit_transition: 'dissolve',
  config_after_game_transition: 'dissolve',
  config_history_length: 250,
  config_history_current_dialogue: true,
  preference_text_cps_default: 0,
  preference_afm_time_default: 15,
  preference_transitions_default: 2,
  preference_skip_unseen_default: false,
  scene_transition: 'dissolve',
  dialogue_transition: 'dissolve',
  custom_variables: [{ id: 'player_name', prompt: 'Как тебя зовут?', default: 'Алексей', maxLength: 20 }],
};

async function loadSettings() {
  try {
    const p = path.join(DATA_DIR, 'admin_settings.json');
    const data = await fs.readFile(p, 'utf-8');
    return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

async function saveSettings(data: Record<string, unknown>) {
  const p = path.join(DATA_DIR, 'admin_settings.json');
  await fs.mkdir(path.dirname(p), { recursive: true });
  const merged = { ...DEFAULT_SETTINGS, ...data } as Record<string, unknown>;
  await fs.writeFile(p, JSON.stringify(merged, null, 2), 'utf-8');
}

export async function GET() {
  const data = await loadSettings();
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const data = await req.json();
  await saveSettings(data);
  return NextResponse.json({ ok: true });
}
