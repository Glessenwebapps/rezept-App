/* Jakobs Rezeptbuch – Version 0.3.1
   Local-first: IndexedDB, schema migration without deleting existing recipes. */
(() => {
  'use strict';
  const DB_NAME = 'jakobs-rezeptbuch';
  const DB_VERSION = 2;
  const STORE = 'recipes';
  const DEFAULT_CATEGORIES = ['Hauptgericht', 'Vorspeise', 'Dessert', 'Backen', 'Beilagen', 'Snack'];
  const $ = (id) => document.getElementById(id);
  let db;
  let recipes = [];
  let categories = loadCategories();
  let editingImages = { cover: null, gallery: [] };
  let toastTimer;

  function loadCategories() {
    try {
      const saved = JSON.parse(localStorage.getItem('jakobs-rezeptbuch-categories') || 'null');
      return Array.isArray(saved) && saved.length
        ? [...new Set([...DEFAULT_CATEGORIES, ...saved.map(String).map(s => s.trim()).filter(Boolean)])]
        : [...DEFAULT_CATEGORIES];
    } catch { return [...DEFAULT_CATEGORIES]; }
  }
  function saveCategories() { localStorage.setItem('jakobs-rezeptbuch-categories', JSON.stringify(categories)); }
  function openDatabase() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) return reject(new Error('Dieser Browser unterstützt IndexedDB nicht.'));
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(STORE)) database.createObjectStore(STORE, { keyPath: 'id' });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Datenbank konnte nicht geöffnet werden.'));
    });
  }
  function store(mode = 'readonly') { return db.transaction(STORE, mode).objectStore(STORE); }
  function requestPromise(request) { return new Promise((resolve, reject) => { request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); }); }
  const getAll = () => requestPromise(store().getAll());
  const put = recipe => requestPromise(store('readwrite').put(recipe));
  const remove = id => requestPromise(store('readwrite').delete(id));
  function makeId() { return `r_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`; }
  function notify(message) {
    $('status').textContent = message;
    $('settingsStatus').textContent = message;
    const t = $('toast'); t.textContent = message; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }
  function escapeHtml(value = '') {
    return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
  function normalizeRecipe(raw) {
    if (!raw || typeof raw !== 'object' || !String(raw.name || '').trim()) throw new Error('Ein gültiger Rezeptname fehlt.');
    const servings = Number(raw.servings);
    const ingredients = Array.isArray(raw.ingredients) ? raw.ingredients.map(item => ({
      name: String(item?.name || '').trim(),
      quantity: item?.quantity === null || item?.quantity === '' || item?.quantity === undefined ? null : Number(item.quantity),
      unit: item?.unit == null ? '' : String(item.unit),
      notes: item?.notes == null ? '' : String(item.notes)
    })).filter(x => x.name) : [];
    const steps = Array.isArray(raw.steps) ? raw.steps.map((step, index) => ({number:index + 1, instruction:String(step?.instruction || '').trim()})).filter(x => x.instruction) : [];
    const knownStatus = ['idea', 'recipe', 'tried'];
    return {
      id:raw.id || makeId(), name:String(raw.name).trim(), description:String(raw.description || ''),
      category:String(raw.category || categories[0] || 'Hauptgericht'),
      status:knownStatus.includes(raw.status) ? raw.status : 'recipe',
      tags:Array.isArray(raw.tags) ? raw.tags.map(String).map(s => s.trim()).filter(Boolean) : [],
      cuisine:raw.cuisine == null ? '' : String(raw.cuisine),
      servings:Number.isFinite(servings) && servings > 0 ? servings : null,
      times:{prepMinutes:raw.times?.prepMinutes == null ? null : Number(raw.times.prepMinutes), cookMinutes:raw.times?.cookMinutes == null ? null : Number(raw.times.cookMinutes)},
      ingredients, steps, source:raw.source && typeof raw.source === 'object' ? raw.source : {},
      favorite:Boolean(raw.favorite), coverImage:typeof raw.coverImage === 'string' ? raw.coverImage : '',
      gallery:Array.isArray(raw.gallery) ? raw.gallery.filter(x => typeof x === 'string') : [],
      createdAt:raw.createdAt || new Date().toISOString(), updatedAt:new Date().toISOString()
    };
  }
  function isComplete(r) { return Boolean(r.ingredients?.length && r.steps?.length); }
  function statusLabel(status) { return ({idea:'Idee',recipe:'Rezept vorhanden',tried:'Ausprobiert'})[status] || 'Rezept vorhanden'; }
  function categoryIcon(name) {
    const key = String(name || '').toLocaleLowerCase('de');
    const paths = {
      hauptgericht:'<circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="5.6"/><path d="M3 4v7M1.5 4v3M4.5 4v3M3 11v9M21 4v16M21 4c-2 2-2 5 0 7"/>',
      vorspeise:'<path d="M3 11h18c-.8 5-4 8-9 8s-8.2-3-9-8Z"/><path d="M5 8c1-2 2-2 3 0M10 7c1-2 2-2 3 0M15 8c1-2 2-2 3 0M12 19v2"/>',
      dessert:'<path d="M4 17h16l-2-8H6l-2 8Z"/><path d="M6 9c0-2 2-3 6-3s6 1 6 3M4 17v3h16v-3M12 6V3M10 4h4"/>',
      backen:'<path d="M4 14c0-5 3-9 8-9s8 4 8 9v5H4v-5Z"/><path d="M8 11c0-2 1-3 2-3M13 9c1-2 2-2 3-1M4 15h16"/>',
      beilagen:'<path d="M12 21c-6-3-8-8-6-13 5 0 9 2 10 7 0 3-1 5-4 6Z"/><path d="M7 8c4 2 6 5 7 10M13 12c1-3 3-4 6-4 0 4-2 7-6 8"/>',
      snack:'<path d="M4 8h16l-2 11H6L4 8Z"/><path d="M5 11h14M7 8l2-3h6l2 3M8 14h8"/>'
    };
    const icon = paths[key] || '<path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4"/>';
    return '<span class="category-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + icon + '</svg></span>';
  }
  function totalTime(r) {
    const prep = r.times && r.times.prepMinutes != null && Number.isFinite(Number(r.times.prepMinutes)) ? Number(r.times.prepMinutes) : null;
    const cook = r.times && r.times.cookMinutes != null && Number.isFinite(Number(r.times.cookMinutes)) ? Number(r.times.cookMinutes) : null;
    return prep === null && cook === null ? null : (prep || 0) + (cook || 0);
  }
  function categoryOptions(selected = '') {
    const list = [...categories]; if (selected && !list.includes(selected)) list.push(selected);
    return list.map(c => `<option value="${escapeHtml(c)}" ${c === selected ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('');
  }
  async function refresh() {
    recipes = (await getAll()).map(r => normalizeRecipe(r)).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    renderAll();
  }
  function cardMarkup(r) {
    const image = r.coverImage ? `<div class="card-image"><img src="${r.coverImage}" alt="" loading="lazy"></div>` : '<div class="card-image placeholder" aria-hidden="true">✳</div>';
    const minutes = totalTime(r);
    const meta = (minutes !== null ? `<span>◷ ${minutes} Min.</span>` : '') + (r.servings ? `<span>♧ ${r.servings} Portionen</span>` : '');
    return `<article class="recipe-card" data-open="${escapeHtml(r.id)}" tabindex="0" role="button" aria-label="${escapeHtml(r.name)} öffnen">${image}<div class="card-body"><div class="card-top"><span class="category">${categoryIcon(r.category)}<span>${escapeHtml(r.category)}</span></span><button class="heart-button ${r.favorite ? 'active' : ''}" data-favorite="${escapeHtml(r.id)}" aria-label="${r.favorite ? 'Aus Favoriten entfernen' : 'Als Favorit markieren'}">${r.favorite ? '♥' : '♡'}</button></div><h3>${escapeHtml(r.name)}</h3><div class="card-meta">${meta}</div></div></article>`;
  }
  function renderAll() {
    const sorted = [...recipes];
    $('quickStats').innerHTML = `<div class="stat-card"><strong>${recipes.length}</strong><span>Rezepte insgesamt</span></div><div class="stat-card"><strong>${recipes.filter(r => r.favorite).length}</strong><span>Favoriten</span></div><div class="stat-card"><strong>${recipes.filter(isComplete).length}</strong><span>Vollständige Rezepte</span></div>`;
    const recent = sorted.slice(0, 4); $('recentGrid').innerHTML = recent.map(cardMarkup).join(''); $('recentEmpty').hidden = recipes.length > 0;
    const ideas = sorted.filter(r => r.status === 'idea').slice(0, 4); $('homeIdeas').innerHTML = ideas.map(cardMarkup).join(''); $('ideasEmpty').hidden = ideas.length > 0;
    const fav = sorted.filter(r => r.favorite).slice(0, 4); $('homeFavorites').innerHTML = fav.map(cardMarkup).join(''); $('favoritesEmpty').hidden = fav.length > 0;
    const query = $('searchInput').value.trim().toLocaleLowerCase('de');
    const cat = $('categoryFilter').value; const status = $('statusFilter').value; const onlyFav = $('favoritesOnly').checked; const sort = $('sortSelect').value;
    let filtered = sorted.filter(r => (!query || `${r.name} ${r.description} ${r.ingredients.map(i => i.name).join(' ')} ${(r.tags || []).join(' ')}`.toLocaleLowerCase('de').includes(query)) && (!cat || r.category === cat) && (!status || r.status === status) && (!onlyFav || r.favorite));
    if (sort === 'name') filtered.sort((a, b) => a.name.localeCompare(b.name, 'de')); else if (sort === 'oldest') filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    $('recipeGrid').innerHTML = filtered.map(cardMarkup).join(''); $('resultCount').textContent = `${filtered.length} ${filtered.length === 1 ? 'Rezept' : 'Rezepte'}`; $('noResults').hidden = filtered.length > 0;
    const favorites = sorted.filter(r => r.favorite); $('favoritesGrid').innerHTML = favorites.map(cardMarkup).join(''); $('favoritesViewEmpty').hidden = favorites.length > 0;
    $('categoryFilter').innerHTML = '<option value="">Alle Kategorien</option>' + categoryOptions(); $('categoryFilter').value = cat;
    $('recipeCategory').innerHTML = categoryOptions($('recipeCategory').value || categories[0]);
    renderCategoryList();
    $('storageInfo').textContent = `${recipes.length} Rezepte werden lokal in diesem Browser gespeichert. Bilder und Galerien sind in den Rezeptdaten enthalten.`;
  }
  function renderCategoryList() {
    $('categoryList').innerHTML = categories.map(c => `<div class="category-row"><span class="category-row-name">${categoryIcon(c)}<span>${escapeHtml(c)}</span></span><span><button data-rename-category="${escapeHtml(c)}">Umbenennen</button><button class="delete" data-delete-category="${escapeHtml(c)}">Löschen</button></span></div>`).join('');
  }
  function switchView(view) {
    document.querySelectorAll('.view').forEach(el => el.classList.toggle('active-view', el.id === `${view}View`));
    document.querySelectorAll('[data-view]').forEach(el => el.classList.toggle('active', el.dataset.view === view));
    if (view === 'recipes') $('searchInput').focus({preventScroll:true});
    window.scrollTo({top:0, behavior:'smooth'});
  }
  function openNewRecipe() {
    $('recipeForm').reset(); $('recipeId').value = ''; $('recipeServings').value = 4;
    $('formTitle').textContent = 'Neues Rezept'; $('recipeStatus').value = 'recipe';
    $('recipePrepMinutes').value = ''; $('recipeCookMinutes').value = '';
    $('recipeCategory').innerHTML = categoryOptions(categories[0]); editingImages = {cover:null, gallery:[]};
    $('currentImages').innerHTML = ''; $('recipeDialog').showModal();
  }
  function editRecipe(id) {
    const r = recipes.find(x => x.id === id); if (!r) return;
    $('recipeId').value = r.id; $('recipeName').value = r.name; $('recipeCategory').innerHTML = categoryOptions(r.category);
    $('recipeStatus').value = r.status; $('recipeServings').value = r.servings || 4; $('recipeTags').value = (r.tags || []).join(', ');
    $('recipePrepMinutes').value = r.times?.prepMinutes ?? ''; $('recipeCookMinutes').value = r.times?.cookMinutes ?? '';
    $('recipeDescription').value = r.description || '';
    $('recipeIngredients').value = r.ingredients.map(i => `${i.quantity ?? ''} | ${i.unit || ''} | ${i.name}${i.notes ? ` (${i.notes})` : ''}`).join('\n');
    $('recipeSteps').value = r.steps.map(s => s.instruction).join('\n');
    editingImages = {cover:r.coverImage || null, gallery:[...(r.gallery || [])]};
    renderCurrentImages(); $('formTitle').textContent = 'Rezept bearbeiten'; $('recipeDialog').showModal();
  }
  function renderCurrentImages() {
    const items = [...(editingImages.cover ? [{src:editingImages.cover,type:'cover',index:0}] : []), ...editingImages.gallery.map((src,index) => ({src,type:'gallery',index}))];
    $('currentImages').innerHTML = items.map((item,i) => `<div class="image-thumb"><img src="${item.src}" alt="Gespeichertes Rezeptbild ${i + 1}"><button type="button" data-remove-image="${item.type}:${item.index}" aria-label="Bild entfernen">×</button></div>`).join('');
  }
  function parseIngredientLines(text) {
    return text.split('\n').map(s => s.trim()).filter(Boolean).map(line => {
      const p = line.split('|').map(x => x.trim());
      if (p.length >= 3) { const q = p[0] === '' ? null : Number(p[0].replace(',', '.')); return {quantity:Number.isFinite(q) ? q : null,unit:p[1],name:p.slice(2).join(' | '),notes:''}; }
      return {quantity:null,unit:'',name:line,notes:''};
    });
  }
  async function imageToDataUrl(file) {
    if (!file.type.startsWith('image/')) throw new Error('Bitte nur Bilddateien auswählen.');
    const max = 1500; let source, width, height, cleanup = () => {};
    if ('createImageBitmap' in window) { source = await createImageBitmap(file); width = source.width; height = source.height; cleanup = () => source.close?.(); }
    else {
      source = await new Promise((resolve,reject) => { const img = new Image(), url = URL.createObjectURL(file); img.onload = () => { URL.revokeObjectURL(url); resolve(img); }; img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Bild konnte nicht gelesen werden.')); }; img.src = url; });
      width = source.naturalWidth; height = source.naturalHeight;
    }
    const scale = Math.min(1, max / Math.max(width, height)); const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * scale); canvas.height = Math.round(height * scale);
    canvas.getContext('2d').drawImage(source, 0, 0, canvas.width, canvas.height); cleanup();
    return canvas.toDataURL('image/jpeg', .82);
  }
  async function saveRecipe(event) {
    event.preventDefault(); const id = $('recipeId').value || makeId(); const old = recipes.find(r => r.id === id);
    let cover = editingImages.cover; let gallery = [...editingImages.gallery];
    const coverFile = $('coverFile').files[0]; if (coverFile) cover = await imageToDataUrl(coverFile);
    for (const file of $('galleryFiles').files) gallery.push(await imageToDataUrl(file));
    if (!cover && gallery.length) cover = gallery.shift();
    const raw = {id,name:$('recipeName').value,category:$('recipeCategory').value,status:$('recipeStatus').value,servings:Number($('recipeServings').value),times:{prepMinutes:$('recipePrepMinutes').value === '' ? null : Number($('recipePrepMinutes').value),cookMinutes:$('recipeCookMinutes').value === '' ? null : Number($('recipeCookMinutes').value)},tags:$('recipeTags').value.split(',').map(s => s.trim()).filter(Boolean),description:$('recipeDescription').value,ingredients:parseIngredientLines($('recipeIngredients').value),steps:$('recipeSteps').value.split('\n').map((instruction,i) => ({number:i + 1,instruction})),favorite:old?.favorite || false,source:old?.source || {},createdAt:old?.createdAt || new Date().toISOString(),coverImage:cover,gallery};
    await put(normalizeRecipe(raw)); $('recipeDialog').close(); await refresh(); notify('Rezept gespeichert.');
  }
  function formatQuantity(value) { return Number.isInteger(value) ? String(value) : String(Math.round(value * 100) / 100).replace('.', ','); }
  function showDetails(id) {
    const r = recipes.find(x => x.id === id); if (!r) return;
    const ingredients = r.ingredients.map(i => `<li>${i.quantity === null ? '' : `${formatQuantity(i.quantity)} `}${escapeHtml(i.unit)} ${escapeHtml(i.name)}${i.notes ? ` <span class="muted">(${escapeHtml(i.notes)})</span>` : ''}</li>`).join('');
    const steps = r.steps.map(s => `<li>${escapeHtml(s.instruction)}</li>`).join('');
    const cover = `<div class="detail-cover-wrap">${r.coverImage ? `<img class="detail-cover" src="${r.coverImage}" alt="${escapeHtml(r.name)}">` : '<div class="detail-cover detail-cover-placeholder" aria-hidden="true">✳</div>'}<div class="detail-cover-actions"><button type="button" class="button secondary" data-change-cover="${escapeHtml(r.id)}">${r.coverImage ? 'Foto ändern' : 'Foto hinzufügen'}</button><input id="detailCoverFile" type="file" accept="image/*" hidden></div></div>`;
    const gallery = (r.gallery || []).map(src => `<img src="${src}" alt="Weitere Ansicht von ${escapeHtml(r.name)}">`).join('');
    $('detailContent').innerHTML = `${cover}<div class="detail-inner"><div class="detail-header"><div><p class="eyebrow">${escapeHtml(r.category)} · ${statusLabel(r.status)}</p><h2>${escapeHtml(r.name)}</h2></div><button class="icon-button" data-close="detailDialog" aria-label="Schließen">×</button></div><p class="detail-meta">${r.servings || '–'} Portionen · ${r.ingredients.length} Zutaten${totalTime(r) !== null ? ' · ' + totalTime(r) + ' Min.' : ''}${r.tags.length ? ' · ' + r.tags.map(escapeHtml).join(' · ') : ''}</p><p class="detail-description">${escapeHtml(r.description)}</p>${gallery ? `<div class="detail-gallery">${gallery}</div>` : ''}<div class="detail-columns"><section><h3>Zutaten</h3><label class="serving-control">Portionen <input id="detailServings" type="number" min="1" max="100" value="${r.servings || 4}"></label><ul class="ingredient-list" id="scaledIngredients">${ingredients}</ul></section><section><h3>Zubereitung</h3><ol class="step-list">${steps || '<li class="muted">Noch keine Zubereitungsschritte hinterlegt.</li>'}</ol></section></div><div class="detail-actions"><button class="button secondary" data-share="${escapeHtml(r.id)}">↗ Teilen</button><button class="button secondary" data-edit="${escapeHtml(r.id)}">Bearbeiten</button><button class="button secondary" data-toggle-favorite="${escapeHtml(r.id)}">${r.favorite ? '♥ Favorit' : '♡ Favorit'}</button><button class="button secondary" data-delete="${escapeHtml(r.id)}">Löschen</button></div></div>`;
    $('detailDialog').showModal();
    $('detailCoverFile').addEventListener('change', async event => {
      const file = event.target.files[0]; if (!file) return;
      try { r.coverImage = await imageToDataUrl(file); await put(r); await refresh(); $('detailDialog').close(); showDetails(id); notify('Titelbild aktualisiert.'); }
      catch (err) { alert(`Foto konnte nicht gespeichert werden: ${err.message}`); }
    });
    $('detailServings').addEventListener('input', () => {
      const target = Math.max(1, Number($('detailServings').value) || 1), base = r.servings || target;
      $('scaledIngredients').innerHTML = r.ingredients.map(i => { const amount = i.quantity === null ? null : formatQuantity(i.quantity * target / base); return `<li>${amount === null ? '' : `${amount} `}${escapeHtml(i.unit)} ${escapeHtml(i.name)}</li>`; }).join('');
    });
  }
  function shareText(r) {
    const lines = [r.name,`${r.servings || '–'} Portionen`,r.description || '', '', 'ZUTATEN',...r.ingredients.map(i => `• ${i.quantity === null ? '' : formatQuantity(i.quantity) + ' '}${i.unit} ${i.name}`),'','ZUBEREITUNG',...r.steps.map((s,i) => `${i + 1}. ${s.instruction}`),'','Aus Jakobs Rezeptbuch'];
    return lines.join('\n');
  }
  async function shareRecipe(id) {
    const r = recipes.find(x => x.id === id); if (!r) return; const text = shareText(r);
    if (navigator.share) { try { await navigator.share({title:r.name,text}); return; } catch (err) { if (err.name === 'AbortError') return; } }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  }
  function validateImport(payload) {
    if (payload?.format !== 'recipe-app-import' || payload?.version !== '1.0' || !Array.isArray(payload.recipes) || !payload.recipes.length) throw new Error('Erwartet wird recipe-app-import, Version 1.0, mit mindestens einem Rezept im recipes-Array.');
    return payload.recipes.map(normalizeRecipe);
  }
  async function importPayload(payload) {
    const incoming = validateImport(payload);
    const duplicates = incoming.filter(recipe => recipes.some(r => r.name.trim().toLocaleLowerCase('de') === recipe.name.trim().toLocaleLowerCase('de')));
    if (duplicates.length && !confirm(`${duplicates.length} Rezept(e) existieren bereits mit gleichem Namen. Sollen diese aktualisiert werden?`)) return;
    let added = 0, updated = 0;
    for (const recipe of incoming) {
      const duplicate = recipes.find(r => r.name.trim().toLocaleLowerCase('de') === recipe.name.trim().toLocaleLowerCase('de'));
      if (duplicate) { recipe.id = duplicate.id; recipe.favorite = duplicate.favorite; recipe.createdAt = duplicate.createdAt; updated++; } else added++;
      await put(recipe);
    }
    await refresh(); notify(`${added} neu hinzugefügt, ${updated} aktualisiert.`);
  }
  async function exportBackup() {
    const data = {format:'jakobs-rezeptbuch-backup',version:'2.0',exportedAt:new Date().toISOString(),categories,recipes};
    const blob = new Blob([JSON.stringify(data,null,2)], {type:'application/json'}); const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `jakobs-rezeptbuch-backup-${new Date().toISOString().slice(0,10)}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000); notify('Backup inklusive Bilder erstellt.');
  }
  async function restoreBackup(file) {
    const payload = JSON.parse(await file.text());
    if (payload?.format !== 'jakobs-rezeptbuch-backup' || !Array.isArray(payload.recipes)) throw new Error('Das ist kein gültiges Rezeptbuch-Backup.');
    if (!confirm(`Backup mit ${payload.recipes.length} Rezepten wiederherstellen? Gleichnamige Rezepte werden aktualisiert; andere bleiben erhalten.`)) return;
    if (Array.isArray(payload.categories) && payload.categories.length) { categories = [...new Set([...DEFAULT_CATEGORIES,...payload.categories.map(String).filter(Boolean)])]; saveCategories(); }
    for (const raw of payload.recipes) {
      const recipe = normalizeRecipe(raw); const duplicate = recipes.find(r => r.name.toLocaleLowerCase('de') === recipe.name.toLocaleLowerCase('de'));
      if (duplicate) recipe.id = duplicate.id; await put(recipe);
    }
    await refresh(); notify('Backup wiederhergestellt.');
  }
  async function addCategory(event) {
    event.preventDefault(); const name = $('newCategory').value.trim(); if (!name) return;
    if (categories.some(c => c.toLocaleLowerCase('de') === name.toLocaleLowerCase('de'))) { notify('Diese Kategorie gibt es bereits.'); return; }
    categories.push(name); saveCategories(); $('newCategory').value = ''; renderAll(); notify('Kategorie hinzugefügt.');
  }
  async function renameCategory(oldName) {
    const value = prompt('Neuer Name für die Kategorie:', oldName); if (value === null) return;
    const name = value.trim(); if (!name || name === oldName) return;
    if (categories.some(c => c.toLocaleLowerCase('de') === name.toLocaleLowerCase('de'))) { alert('Diese Kategorie gibt es bereits.'); return; }
    categories = categories.map(c => c === oldName ? name : c);
    for (const r of recipes) if (r.category === oldName) { r.category = name; await put(r); }
    saveCategories(); await refresh(); notify('Kategorie umbenannt.');
  }
  async function deleteCategory(name) {
    const used = recipes.some(r => r.category === name);
    if (used) { alert('Diese Kategorie wird noch von mindestens einem Rezept verwendet. Ändere zuerst die Kategorie dieser Rezepte.'); return; }
    if (!confirm(`Kategorie „${name}“ wirklich löschen?`)) return;
    categories = categories.filter(c => c !== name); if (!categories.length) categories = [...DEFAULT_CATEGORIES];
    saveCategories(); renderAll(); notify('Kategorie gelöscht.');
  }
  document.addEventListener('click', async event => {
    const view = event.target.closest('[data-view]'); if (view) { event.preventDefault(); switchView(view.dataset.view); return; }
    const close = event.target.closest('[data-close]'); if (close) { $(close.dataset.close).close(); return; }
    const startAction = event.target.closest('[data-start-action]');
    if (startAction) { $('newRecipeChoiceDialog').close(); if (startAction.dataset.startAction === 'manual') openNewRecipe(); else $('jsonDialog').showModal(); return; }
    const changeCover = event.target.closest('[data-change-cover]');
    if (changeCover) { $('detailCoverFile').click(); return; }
    const fav = event.target.closest('[data-favorite]');
    if (fav) { event.stopPropagation(); const r = recipes.find(x => x.id === fav.dataset.favorite); if (r) { r.favorite = !r.favorite; await put(r); await refresh(); } return; }
    const open = event.target.closest('[data-open]'); if (open) { showDetails(open.dataset.open); return; }
    const edit = event.target.closest('[data-edit]'); if (edit) { $('detailDialog').close(); editRecipe(edit.dataset.edit); return; }
    const del = event.target.closest('[data-delete]');
    if (del && confirm('Dieses Rezept wirklich löschen?')) { await remove(del.dataset.delete); $('detailDialog').close(); await refresh(); notify('Rezept gelöscht.'); return; }
    const toggle = event.target.closest('[data-toggle-favorite]');
    if (toggle) { const r = recipes.find(x => x.id === toggle.dataset.toggleFavorite); if (r) { r.favorite = !r.favorite; await put(r); $('detailDialog').close(); await refresh(); } return; }
    const share = event.target.closest('[data-share]'); if (share) { await shareRecipe(share.dataset.share); return; }
    const removeImage = event.target.closest('[data-remove-image]');
    if (removeImage) { const [type,index] = removeImage.dataset.removeImage.split(':'); if (type === 'cover') { editingImages.cover = null; $('coverFile').value = ''; } else editingImages.gallery.splice(Number(index),1); renderCurrentImages(); return; }
    const rename = event.target.closest('[data-rename-category]'); if (rename) { await renameCategory(rename.dataset.renameCategory); return; }
    const removeCat = event.target.closest('[data-delete-category]'); if (removeCat) { await deleteCategory(removeCat.dataset.deleteCategory); return; }
  });
  document.addEventListener('keydown', event => { const card = event.target.closest('[data-open]'); if (card && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); showDetails(card.dataset.open); } });
  $('recipeForm').addEventListener('submit', e => saveRecipe(e).catch(err => alert(`Speichern fehlgeschlagen: ${err.message}`)));
  $('newRecipeBtn').addEventListener('click', () => $('newRecipeChoiceDialog').showModal());
  $('searchInput').addEventListener('input', renderAll); $('categoryFilter').addEventListener('change', renderAll); $('statusFilter').addEventListener('change', renderAll); $('favoritesOnly').addEventListener('change', renderAll); $('sortSelect').addEventListener('change', renderAll);
  $('jsonForm').addEventListener('submit', async e => { e.preventDefault(); try { await importPayload(JSON.parse($('jsonInput').value)); $('jsonInput').value = ''; $('jsonDialog').close(); } catch (err) { alert(`Import fehlgeschlagen: ${err.message}`); } });
  $('backupBtn').addEventListener('click', exportBackup); $('restoreBtn').addEventListener('click', () => $('restoreFile').click());
  $('restoreFile').addEventListener('change', async e => { const file = e.target.files[0]; if (!file) return; try { await restoreBackup(file); } catch (err) { alert(`Wiederherstellung fehlgeschlagen: ${err.message}`); } e.target.value = ''; });
  $('categoryForm').addEventListener('submit', addCategory);
  $('coverFile').addEventListener('change', () => { const file = $('coverFile').files[0]; if (file) { const reader = new FileReader(); reader.onload = () => { editingImages.cover = reader.result; renderCurrentImages(); }; reader.readAsDataURL(file); } });
  openDatabase().then(async database => { db = database; await refresh(); }).catch(err => { notify(err.message); alert(err.message); });
})();