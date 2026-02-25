import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

import { GAME_DIR } from '../_paths';

const SCRIPT_PATH = path.join(GAME_DIR, 'script.rpy');
const DATA_PATH = path.join(GAME_DIR, 'data', 'admin_story.json');

type Scene = { id: string; background: string; music: string; dialogues: { speaker: string; text: string }[]; choices: { text: string; next: string; effects: Record<string, unknown> }[] };

const CHARACTERS = new Set(['elena', 'anna', 'maria', 'mc', 'headmaster', 'victor', 'narrator']);

function parseScript(content: string): Scene[] {
  const scenes: Scene[] = [];
  const lines = content.split('\n');
  let current: Scene | null = null;
  let currentBg = 'bg school';

  function flush() {
    if (current && (current.dialogues.length > 0 || current.choices.length > 0 || scenes.some(s => s.choices.some(c => c.next === current!.id)))) {
      scenes.push(current);
    }
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const t = line.trim();

    if (t.startsWith('#') || !t) continue;

    const labelMatch = t.match(/^label\s+(\w+)\s*:/);
    if (labelMatch) {
      const id = labelMatch[1];
      if (id === 'splashscreen' || id === 'main_menu') continue;
      flush();
      current = { id, background: currentBg, music: '', dialogues: [], choices: [] };
      continue;
    }

    if (!current) continue;

    const sceneMatch = t.match(/^scene\s+(.+)$/);
    if (sceneMatch) {
      currentBg = sceneMatch[1].trim();
      current.background = currentBg;
      continue;
    }

    const sayCharMatch = t.match(/^([a-z_]+)\s+"((?:[^"\\]|\\.)*)"/);
    if (sayCharMatch) {
      const speaker = CHARACTERS.has(sayCharMatch[1]) ? sayCharMatch[1] : 'narrator';
      current.dialogues.push({ speaker, text: sayCharMatch[2] });
      continue;
    }

    const sayNarrMatch = t.match(/^"((?:[^"\\]|\\.)*)"/);
    if (sayNarrMatch) {
      current.dialogues.push({ speaker: 'narrator', text: sayNarrMatch[1] });
      continue;
    }

    if (t === 'menu:') {
      const menuIndent = line.match(/^(\s*)/)?.[1].length ?? 0;
      i++;
      let fallbackNext = '';
      while (i < lines.length) {
        const ml = lines[i];
        const leadingSpaces = ml.match(/^(\s*)/)?.[1].length ?? 0;
        const mt = ml.trim();
        if (mt.startsWith('#') || mt === '') { i++; continue; }

        if (leadingSpaces <= menuIndent && (mt.startsWith('jump ') || mt.startsWith('label'))) {
          if (mt.startsWith('jump ')) fallbackNext = mt.replace(/jump\s+/, '').trim();
          break;
        }

        const choiceMatch = mt.match(/^"((?:[^"\\]|\\.)*)"\s*:?\s*$/);
        if (choiceMatch) {
          const text = choiceMatch[1];
          let next = '';
          const effects: Record<string, unknown> = {};
          i++;
          while (i < lines.length) {
            const nl = lines[i];
            const nt = nl.trim();
            const jumpMatch = nt.match(/jump\s+(\w+)/);
            if (jumpMatch) {
              next = jumpMatch[1];
              fallbackNext = next;
              const affMatch = nl.match(/(\w+_affection)\s*(\+=|=)\s*(\d+)/);
              if (affMatch) effects[affMatch[1]] = parseInt(affMatch[3], 10);
              const metMatch = nl.match(/(met_\w+)\s*=\s*True/);
              if (metMatch) effects[metMatch[1]] = true;
              i++;
              break;
            }
            if (nt.startsWith('$')) {
              const affMatch = nt.match(/(\w+_affection)\s*(\+=|=)\s*(\d+)/);
              if (affMatch) effects[affMatch[1]] = parseInt(affMatch[3], 10);
            }
            if (nt.match(/^\w+\s+"/) || nt.startsWith('label')) break;
            if (nt.startsWith('"') && !nt.includes(':')) break;
            const nextIndent = nl.match(/^(\s*)/)?.[1].length ?? 0;
            if (nextIndent <= leadingSpaces && (nt.startsWith('"') || nt.startsWith('jump'))) break;
            i++;
          }
          if (!next && fallbackNext) next = fallbackNext;
          current.choices.push({ text, next, effects });
          continue;
        }

        const condChoiceMatch = mt.match(/^"((?:[^"\\]|\\.)*)"\s+if\s+.+:\s*jump\s+(\w+)/);
        if (condChoiceMatch) {
          current.choices.push({ text: condChoiceMatch[1], next: condChoiceMatch[2], effects: {} });
          i++;
          continue;
        }

        i++;
      }
      continue;
    }

    const jumpMatch = t.match(/^jump\s+(\w+)/);
    if (jumpMatch && current.choices.length === 0 && current.dialogues.length > 0) {
      current.choices.push({ text: 'Дальше', next: jumpMatch[1], effects: {} });
    }
  }

  flush();
  return scenes;
}

export async function POST() {
  try {
    const content = await fs.readFile(SCRIPT_PATH, 'utf-8');
    const scenes = parseScript(content);
    const output = { scenes };
    await fs.mkdir(path.dirname(DATA_PATH), { recursive: true });
    await fs.writeFile(DATA_PATH, JSON.stringify(output, null, 2), 'utf-8');
    return NextResponse.json({ ok: true, count: scenes.length });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 });
  }
}
