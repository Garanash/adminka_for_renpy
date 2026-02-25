#!/usr/bin/env node
/**
 * Парсит script.rpy и генерирует admin_story.json
 * Запуск: node scripts/parse-rpy.js
 */

const fs = require('fs');
const path = require('path');

const SCRIPT_PATH = path.join(__dirname, '../../game/script.rpy');
const OUTPUT_PATH = path.join(__dirname, '../../game/data/admin_story.json');

const content = fs.readFileSync(SCRIPT_PATH, 'utf-8');
const lines = content.split('\n');

const scenes = [];
let currentScene = null;
let currentDialogues = [];
let currentChoices = [];
let currentBg = 'bg school';

// Известные персонажи из define
const characters = ['elena', 'anna', 'maria', 'mc', 'headmaster', 'victor', 'narrator'];

function pushScene(id, background) {
  if (currentScene) {
    currentScene.dialogues = currentDialogues;
    currentScene.choices = currentChoices;
    scenes.push(currentScene);
  }
  currentScene = { id, background, dialogues: [], choices: [], music: '' };
  currentDialogues = [];
  currentChoices = [];
  currentBg = background;
}

function speakerFromToken(tok) {
  if (!tok || tok.startsWith('"')) return 'narrator';
  const t = tok.trim();
  if (characters.includes(t)) return t;
  return t;
}

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  const trimmed = line.trim();

  // Пропускаем комментарии и пустые
  if (trimmed.startsWith('#') || !trimmed) continue;

  // label name:
  const labelMatch = trimmed.match(/^label\s+(\w+)\s*:/);
  if (labelMatch) {
    const id = labelMatch[1];
    if (id === 'splashscreen' || id === 'main_menu') continue;
    pushScene(id, currentBg);
    currentScene = { id, background: currentBg, dialogues: [], choices: [], music: '' };
    continue;
  }

  // scene bg xxx
  const sceneMatch = trimmed.match(/^scene\s+(.+?)(?:\s|$)/);
  if (sceneMatch) {
    currentBg = sceneMatch[1].trim();
    if (currentScene) currentScene.background = currentBg;
    continue;
  }

  // Диалог: character "text" или "text"
  const sayMatch = trimmed.match(/^([a-z_]+)\s+"((?:[^"\\]|\\.)*)"/);
  if (sayMatch) {
    const speaker = characters.includes(sayMatch[1]) ? sayMatch[1] : 'narrator';
    currentDialogues.push({ speaker, text: sayMatch[2] });
    continue;
  }
  const narrMatch = trimmed.match(/^"((?:[^"\\]|\\.)*)"/);
  if (narrMatch) {
    currentDialogues.push({ speaker: 'narrator', text: narrMatch[1] });
    continue;
  }

  // menu блок
  if (trimmed === 'menu:') {
    i++;
    while (i < lines.length) {
      const mL = lines[i];
      const mT = mL.trim();
      if (mT.startsWith('#')) { i++; continue; }
      // "choice":
      const choiceMatch = mT.match(/^"((?:[^"\\]|\\.)*)"\s*(?::|$)/);
      if (choiceMatch) {
        const choiceText = choiceMatch[1];
        let next = '';
        let effects = {};
        // Следующая строка может быть jump или $ var
        i++;
        while (i < lines.length) {
          const nl = lines[i].trim();
          if (nl.startsWith('jump ')) {
            next = nl.replace(/^jump\s+/, '').trim();
            break;
          }
          if (nl.startsWith('$') && nl.includes('_affection')) {
            const effMatch = nl.match(/(\w+_affection)\s*(\+=|=)\s*(\d+)/);
            if (effMatch) effects[effMatch[1]] = parseInt(effMatch[3], 10);
          }
          if (nl === '' || nl.startsWith('"') || nl.match(/^\w+\s+"/)) break;
          i++;
        }
        currentChoices.push({ text: choiceText, next, effects });
        continue;
      }
      // "choice" if cond: jump X
      const condMatch = mT.match(/^"((?:[^"\\]|\\.)*)"\s+if\s+.+:\s*jump\s+(\w+)/);
      if (condMatch) {
        currentChoices.push({ text: condMatch[1], next: condMatch[2], effects: {} });
        i++;
        continue;
      }
      if (mT.startsWith('jump ')) break;
      if (mT === '' || mT.startsWith('label')) break;
      i++;
    }
    continue;
  }

  // jump xxx (одиночный, без menu)
  const jumpMatch = trimmed.match(/^jump\s+(\w+)/);
  if (jumpMatch && currentScene && currentChoices.length === 0 && currentDialogues.length > 0) {
    currentChoices.push({ text: 'Дальше', next: jumpMatch[1], effects: {} });
  }
}

pushScene('_end', currentBg);

// Убираем служебную сцену
const filtered = scenes.filter(s => s.id !== '_end' && s.dialogues.length > 0 || s.choices.length > 0 || scenes.find(sc => sc.choices.some(c => c.next === s.id)));

const output = { scenes: scenes.filter(s => s.id !== '_end') };
fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
fs.writeFileSync(OUTPUT_PATH, JSON.stringify(output, null, 2), 'utf-8');
console.log('Импортировано сцен:', output.scenes.length);
