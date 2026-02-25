// ProjectXSchool — Веб-редактор сценариев

let data = {
  story: { scenes: [] },
  characters: [],
  backgrounds: [],
  gallery: []
};

let editingSceneIdx = -1;
let editingCharIdx = -1;
let editingDialogueIdx = -1;
let editingChoiceIdx = -1;
let editingImageIdx = -1;

// === Загрузка данных ===
async function loadAll() {
  try {
    const [s, c, b, g] = await Promise.all([
      fetch('/api/story').then(r => r.json()),
      fetch('/api/characters').then(r => r.json()),
      fetch('/api/backgrounds').then(r => r.json()),
      fetch('/api/gallery').then(r => r.json())
    ]);
    data.story = (s && s.scenes) ? s : { scenes: [] };
    data.characters = Array.isArray(c) ? c : [];
    data.backgrounds = Array.isArray(b) ? b : [];
    data.gallery = Array.isArray(g) ? g : [];
    renderAll();
  } catch (e) {
    showStatus('Ошибка загрузки: ' + e.message, 'error');
  }
}

// === Сохранение ===
async function saveAll() {
  showStatus('Сохранение...');
  try {
    await Promise.all([
      fetch('/api/story', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data.story) }),
      fetch('/api/characters', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data.characters) }),
      fetch('/api/backgrounds', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data.backgrounds) }),
      fetch('/api/gallery', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data.gallery) })
    ]);
    showStatus('Сохранено!');
  } catch (e) {
    showStatus('Ошибка: ' + e.message, 'error');
  }
}

function showStatus(msg, type = 'ok') {
  const el = document.getElementById('status');
  el.textContent = msg;
  el.style.color = type === 'error' ? '#dc3545' : '#28a745';
}

// === Вкладки ===
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(p => p.classList.add('hidden'));
    tab.classList.add('active');
    document.getElementById('panel-' + tab.dataset.tab).classList.remove('hidden');
  });
});

document.getElementById('btnSave').addEventListener('click', saveAll);

// === СЮЖЕТ ===
function renderScenes() {
  const list = document.getElementById('sceneList');
  const scenes = data.story.scenes || [];
  list.innerHTML = scenes.map((sc, i) => `
    <div class="card">
      <div class="card-info">
        <div class="card-title">Сцена ${i + 1}: ${sc.id || '(без id)'}</div>
        <div class="card-meta">Фон: ${sc.background || '-'} | Диалогов: ${(sc.dialogues || []).length} | Выборов: ${(sc.choices || []).length}</div>
      </div>
      <div class="card-actions">
        <button class="btn btn-small" onclick="openSceneEditor(${i})">Редактировать</button>
        <button class="btn btn-small btn-danger" onclick="deleteScene(${i})">Удалить</button>
      </div>
    </div>
  `).join('');
}

function addScene() {
  const scenes = data.story.scenes || [];
  const n = scenes.length + 1;
  scenes.push({
    id: 'scene_' + n,
    background: 'bg school',
    music: '',
    dialogues: [{ speaker: 'narrator', text: 'Новый текст.' }],
    choices: [{ text: 'Выбор 1', next: 'scene_' + (n + 1), effects: {} }]
  });
  data.story.scenes = scenes;
  renderScenes();
  openSceneEditor(scenes.length - 1);
}

function deleteScene(idx) {
  if (!confirm('Удалить сцену?')) return;
  data.story.scenes.splice(idx, 1);
  renderScenes();
  closeSceneEditor();
}

function openSceneEditor(idx) {
  editingSceneIdx = idx;
  const sc = data.story.scenes[idx];
  document.getElementById('sceneId').value = sc.id || '';
  document.getElementById('sceneBg').value = sc.background || '';
  document.getElementById('sceneMusic').value = sc.music || '';
  renderDialogueList();
  renderChoiceList();
  document.getElementById('sceneEditor').classList.remove('hidden');
}

function closeSceneEditor() {
  editingSceneIdx = -1;
  document.getElementById('sceneEditor').classList.add('hidden');
}

function saveScene() {
  if (editingSceneIdx < 0) return;
  const sc = data.story.scenes[editingSceneIdx];
  sc.id = document.getElementById('sceneId').value.trim() || sc.id;
  sc.background = document.getElementById('sceneBg').value.trim() || 'bg school';
  sc.music = document.getElementById('sceneMusic').value.trim();
  showStatus('Сцена сохранена (нажми «Сохранить всё» для записи в файл)');
  renderScenes();
}

function renderDialogueList() {
  const sc = data.story.scenes[editingSceneIdx];
  const dialogues = sc.dialogues || [];
  let speakers = ['narrator', 'headmaster', 'mc', ...(data.characters || []).map(ch => ch.id).filter(Boolean)];
  dialogues.forEach(d => { if (d.speaker && !speakers.includes(d.speaker)) speakers.push(d.speaker); });
  const uniq = [...new Set(speakers)];
  document.getElementById('dialogueList').innerHTML = dialogues.map((d, i) => `
    <div class="item-row">
      <select style="max-width:140px" onchange="updateDialogue(${i}, 'speaker', this.value)">
        ${uniq.map(s => `<option value="${escapeHtml(s)}" ${(d.speaker || '') === s ? 'selected' : ''}>${escapeHtml(s)}</option>`).join('')}
      </select>
      <input type="text" value="${escapeHtml(d.text || '')}" placeholder="Текст фразы" onchange="updateDialogue(${i}, 'text', this.value)">
      <button class="btn btn-small btn-danger" onclick="deleteDialogue(${i})">×</button>
    </div>
  `).join('');
}

function updateDialogue(idx, field, val) {
  data.story.scenes[editingSceneIdx].dialogues[idx][field] = val;
}

function addDialogue() {
  data.story.scenes[editingSceneIdx].dialogues = data.story.scenes[editingSceneIdx].dialogues || [];
  data.story.scenes[editingSceneIdx].dialogues.push({ speaker: 'narrator', text: '' });
  renderDialogueList();
}

function deleteDialogue(idx) {
  data.story.scenes[editingSceneIdx].dialogues.splice(idx, 1);
  renderDialogueList();
}

function renderChoiceList() {
  const sc = data.story.scenes[editingSceneIdx];
  const choices = sc.choices || [];
  const sceneIds = (data.story.scenes || []).map(s => s.id).filter(Boolean);
  document.getElementById('choiceList').innerHTML = choices.map((c, i) => `
    <div class="item-row choice-row">
      <input type="text" value="${escapeHtml(c.text || '')}" placeholder="Текст выбора" style="flex:1" onchange="updateChoice(${i}, 'text', this.value)">
      <select class="choice-next" onchange="updateChoice(${i}, 'next', this.value)" style="max-width:150px">
        <option value="">— сцена —</option>
        ${sceneIds.map(id => `<option value="${escapeHtml(id)}" ${c.next === id ? 'selected' : ''}>${escapeHtml(id)}</option>`).join('')}
      </select>
      <input type="text" value="${escapeHtml(JSON.stringify(c.effects || {}))}" placeholder='{"key":1}' style="max-width:140px;font-size:11px" onchange="try{updateChoice(${i},'effects',JSON.parse(this.value||'{}'))}catch(e){}">
      <button class="btn btn-small btn-danger" onclick="deleteChoice(${i})">×</button>
    </div>
  `).join('');
}

function updateChoice(idx, field, val) {
  data.story.scenes[editingSceneIdx].choices[idx][field] = val;
}

function addChoice() {
  data.story.scenes[editingSceneIdx].choices = data.story.scenes[editingSceneIdx].choices || [];
  data.story.scenes[editingSceneIdx].choices.push({ text: '', next: '', effects: {} });
  renderChoiceList();
}

function deleteChoice(idx) {
  data.story.scenes[editingSceneIdx].choices.splice(idx, 1);
  renderChoiceList();
}

function escapeHtml(s) {
  const d = document.createElement('div');
  d.textContent = s;
  return d.innerHTML;
}

// === ПЕРСОНАЖИ ===
function renderCharacters() {
  const list = document.getElementById('charList');
  list.innerHTML = (data.characters || []).map((ch, i) => `
    <div class="card">
      <div class="color-preview" style="background:${ch.color || '#888'}"></div>
      <div class="card-info" style="flex:1">
        <div class="card-title">${escapeHtml(ch.name || '(без имени)')}</div>
        <div class="card-meta">ID: ${escapeHtml(ch.id || '-')} | Картинок: ${(ch.images || []).length}</div>
      </div>
      <div class="card-actions">
        <button class="btn btn-small" onclick="openCharEditor(${i})">Редактировать</button>
        <button class="btn btn-small btn-danger" onclick="deleteCharacter(${i})">Удалить</button>
      </div>
    </div>
  `).join('');
}

function addCharacter() {
  const n = (data.characters || []).length + 1;
  data.characters.push({
    id: 'char_' + n,
    name: 'Новый персонаж',
    color: '#ffffff',
    bio: '',
    images: [{ tag: 'new_tag', file: '' }]
  });
  renderCharacters();
  openCharEditor(data.characters.length - 1);
}

function deleteCharacter(idx) {
  if (!confirm('Удалить персонажа?')) return;
  data.characters.splice(idx, 1);
  renderCharacters();
  closeCharEditor();
}

function openCharEditor(idx) {
  editingCharIdx = idx;
  const ch = data.characters[idx];
  document.getElementById('charName').value = ch.name || '';
  document.getElementById('charId').value = ch.id || '';
  document.getElementById('charColor').value = ch.color || '#ffffff';
  document.getElementById('charBio').value = ch.bio || '';
  renderCharImageList();
  document.getElementById('charEditor').classList.remove('hidden');
}

function closeCharEditor() {
  editingCharIdx = -1;
  document.getElementById('charEditor').classList.add('hidden');
}

function saveCharacter() {
  if (editingCharIdx < 0) return;
  const ch = data.characters[editingCharIdx];
  ch.name = document.getElementById('charName').value.trim() || ch.name;
  ch.id = document.getElementById('charId').value.trim() || ch.id;
  ch.color = document.getElementById('charColor').value.trim() || '#ffffff';
  ch.bio = document.getElementById('charBio').value.trim();
  showStatus('Персонаж сохранён');
  renderCharacters();
}

function renderCharImageList() {
  const ch = data.characters[editingCharIdx];
  const imgs = ch.images || [];
  document.getElementById('charImageList').innerHTML = imgs.map((img, i) => `
    <div class="item-row">
      <input type="text" value="${escapeHtml(img.tag || '')}" placeholder="Тег (elena happy)" onchange="updateCharImage(${i}, 'tag', this.value)">
      <input type="text" value="${escapeHtml(img.file || '')}" placeholder="Путь к файлу" onchange="updateCharImage(${i}, 'file', this.value)">
      <button class="btn btn-small btn-danger" onclick="deleteCharImage(${i})">×</button>
    </div>
  `).join('');
}

function updateCharImage(idx, field, val) {
  data.characters[editingCharIdx].images[idx][field] = val;
}

function addCharImage() {
  data.characters[editingCharIdx].images = data.characters[editingCharIdx].images || [];
  data.characters[editingCharIdx].images.push({ tag: '', file: '' });
  renderCharImageList();
}

function deleteCharImage(idx) {
  data.characters[editingCharIdx].images.splice(idx, 1);
  renderCharImageList();
}

// === ФОНЫ ===
function renderBackgrounds() {
  const list = document.getElementById('bgList');
  list.innerHTML = (data.backgrounds || []).map((bg, i) => `
    <div class="bg-item">
      <div class="color-preview" style="background:${bg.color || '#333'}"></div>
      <div style="flex:1">
        <strong>${escapeHtml(bg.id || '-')}</strong>
        <div style="font-size:12px;color:#666">${escapeHtml(bg.file || '(цвет)')}</div>
      </div>
      <button class="btn btn-small" onclick="editBackground(${i})">Редактировать</button>
      <button class="btn btn-small btn-danger" onclick="deleteBackground(${i})">×</button>
    </div>
  `).join('');
}

function addBackground() {
  const n = (data.backgrounds || []).length + 1;
  data.backgrounds.push({ id: 'bg new_' + n, file: '', color: '#333333' });
  renderBackgrounds();
  editBackground(data.backgrounds.length - 1);
}

function deleteBackground(idx) {
  if (!confirm('Удалить фон?')) return;
  data.backgrounds.splice(idx, 1);
  renderBackgrounds();
}

function editBackground(idx) {
  const bg = data.backgrounds[idx];
  const html = `
    <h4>Редактировать фон</h4>
    <div class="form-group">
      <label>ID</label>
      <input type="text" id="modalBgId" value="${escapeHtml(bg.id || '')}">
    </div>
    <div class="form-group">
      <label>Цвет</label>
      <input type="text" id="modalBgColor" value="${escapeHtml(bg.color || '#333')}">
    </div>
    <div class="form-group">
      <label>Путь к файлу</label>
      <input type="text" id="modalBgFile" value="${escapeHtml(bg.file || '')}">
    </div>
    <div class="modal-actions">
      <button class="btn btn-primary" onclick="saveBackground(${idx})">Сохранить</button>
      <button class="btn btn-outline" onclick="closeModal()">Отмена</button>
    </div>
  `;
  showModal(html, () => saveBackground(idx));
}

function saveBackground(idx) {
  data.backgrounds[idx].id = document.getElementById('modalBgId').value.trim();
  data.backgrounds[idx].color = document.getElementById('modalBgColor').value.trim();
  data.backgrounds[idx].file = document.getElementById('modalBgFile').value.trim();
  closeModal();
  renderBackgrounds();
}

// === ГАЛЕРЕЯ ===
function renderGallery() {
  const list = document.getElementById('galleryList');
  list.innerHTML = (data.gallery || []).map((g, i) => `
    <div class="gallery-item">
      <div style="flex:1">
        <strong>${escapeHtml(g.id || '-')}</strong> → ${escapeHtml(g.image || '-')}
        <div style="font-size:12px;color:#666">${escapeHtml(g.condition || '')}</div>
      </div>
      <button class="btn btn-small" onclick="editGalleryItem(${i})">Редактировать</button>
      <button class="btn btn-small btn-danger" onclick="deleteGalleryItem(${i})">×</button>
    </div>
  `).join('');
}

function addGalleryItem() {
  data.gallery.push({ id: 'new_item', image: 'elena happy', condition: 'persistent.beaten' });
  renderGallery();
  editGalleryItem(data.gallery.length - 1);
}

function deleteGalleryItem(idx) {
  if (!confirm('Удалить?')) return;
  data.gallery.splice(idx, 1);
  renderGallery();
}

function editGalleryItem(idx) {
  const g = data.gallery[idx];
  const html = `
    <h4>Элемент галереи</h4>
    <div class="form-group">
      <label>ID кнопки</label>
      <input type="text" id="modalGalId" value="${escapeHtml(g.id || '')}">
    </div>
    <div class="form-group">
      <label>Изображение</label>
      <input type="text" id="modalGalImage" value="${escapeHtml(g.image || '')}">
    </div>
    <div class="form-group">
      <label>Условие</label>
      <input type="text" id="modalGalCond" value="${escapeHtml(g.condition || '')}">
    </div>
    <div class="modal-actions">
      <button class="btn btn-primary" onclick="saveGalleryItem(${idx})">Сохранить</button>
      <button class="btn btn-outline" onclick="closeModal()">Отмена</button>
    </div>
  `;
  showModal(html);
}

function saveGalleryItem(idx) {
  data.gallery[idx].id = document.getElementById('modalGalId').value.trim();
  data.gallery[idx].image = document.getElementById('modalGalImage').value.trim();
  data.gallery[idx].condition = document.getElementById('modalGalCond').value.trim();
  closeModal();
  renderGallery();
}

// === Модалка ===
function showModal(html) {
  document.getElementById('modalContent').innerHTML = html;
  document.getElementById('modalOverlay').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('modalOverlay').classList.add('hidden');
}

document.getElementById('modalOverlay').addEventListener('click', e => {
  if (e.target.id === 'modalOverlay') closeModal();
});

// === Рендер всего ===
function renderAll() {
  renderScenes();
  renderCharacters();
  renderBackgrounds();
  renderGallery();
}

// Инициализация
loadAll();
