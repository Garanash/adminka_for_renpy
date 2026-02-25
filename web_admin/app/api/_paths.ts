import path from 'path';

export const PROJECT_ROOT = process.env.GAME_DIR
  ? path.resolve(process.env.GAME_DIR)
  : path.resolve(process.cwd(), '..');

export const GAME_DIR = path.join(PROJECT_ROOT, 'game');
export const DATA_DIR = path.join(GAME_DIR, 'data');
export const GAME_IMAGES_DIR = path.join(GAME_DIR, 'images');
export const GAME_AUDIO_DIR = path.join(GAME_DIR, 'audio');
