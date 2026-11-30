/* Jakobs Rezeptbuch – Version 0.1.1
   Local-first: recipe records are stored in IndexedDB. */
(() => {
  'use strict';
  const DB_NAME = 'jakobs-rezeptbuch';
  const DB_VERSION = 1;
  const STORE = 'recipes';
  const $ = (id) => document.getElementById(id);
  let db;
  let recipes = [];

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
  function getAll() {
    return new Promise((resolve, reject) => {
      const req = store().getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }
  function put(recipe) {
    return new Promise((resolve, reject) => {
      const req = store('readwrite').put(recipe);
      req.onsuccess = () => resolve(); req.onerror = () => reject(req.error);
    });
  }
  function remove(id) {
    return new Promise((resolve, reject) => {
      const req = store('readwrite').delete(id);
      req.onsuccess = () => resolve(); req.onerror = () => reject(req.error);
    });
  }
  function makeId() { return `r_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`; }
  function setStatus(message) { $('status').textContent = message; }
  function escapeHtml(value = '') {
    return String(value).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
  function normalizeRecipe(raw) {
    if (!raw || typeof raw !== 'object') throw new Error('Rezeptdatensatz ist ungültig.');
    if (!String(raw.name || '').trim()) throw new Error('Ein Rezeptname fehlt.');
    const servings = Number(raw.servings);
    const ingredients = Array.isArray(raw.ingredients) ? raw.ingredients.map((item) => ({
      name: String(item?.name || '').trim(), quantity: item?.quantity === null || item?.quantity === '' || item?.quantity === undefined ? null : Number(item.quantity),
      unit: item?.unit == null ? '' : String(item.unit), notes: item?.notes == null ? '' : String(item.notes)
    })).filter((item) => item.name) : [];
    const steps = Array.isArray(raw.steps) ? raw.steps.map((step, index) => ({ number: index + 1, instruction: String(step?.instruction || '').trim() })).filter((step) => step.instruction) : [];
    return {
      id: raw.id || makeId(), name: String(raw.name).trim(), description: String(raw.description || ''),
      category: String(raw.category || 'Ohne Kategorie'), cuisine: raw.cuisine == null ? '' : String(raw.cuisine),
      tags: Array.isArray(raw.tags) ? raw.tags.map(String) : [], servings: Number.isFinite(servings) && servings > 0 ? servings : null,
      times: { prepMinutes: Number.isFinite(Number(raw.times?.prepMinutes)) && raw.times?.prepMinutes !== null ? Number(raw.times.prepMinutes) : null,
        cookMinutes: Number.isFinite(Number(raw.times?.cookMinutes)) && raw.times?.cookMinutes !== null ? Number(raw.times.cookMinutes) : null },
      ingredients, steps, source: raw.source && typeof raw.source === 'object' ? raw.source : {},
      favorite: Boolean(raw.favorite), createdAt: raw.createdAt || new Date().toISOString(), updatedAt: new Date().toISOString()
    };
  }
  function validateImport(payload) {
    if (payload?.format !== 'recipe-app-import' || payload?.version !== '1.0' || !Array.isArray(payload.recipes)) {
      throw new Error('Unbekanntes Format. Erwartet wird recipe-app-import, Version 1.0, mit einem recipes-Array.');
    }
    if (!payload.recipes.length) throw new Error('Die Importdatei enthält keine Rezepte.');
    return payload.recipes.map(normalizeRecipe);
  }
  async function refresh() {
    recipes = (await getAll()).sort((a,b) => a.name.localeCompare(b.name, 'de'));
    render();
  }
  function render() {
    const query = $('searchInput').value.trim().toLocaleLowerCase('de');
    const category = $('categoryFilter').value;
    const onlyFavorites = $('favoritesOnly').checked;
    const filtered = recipes.filter((r) => (!query || `${r.name} ${r.description} ${(r.tags || []).join(' ')}`.toLocaleLowerCase('de').includes(query)) && (!category || r.category === category) && (!onlyFavorites || r.favorite));
    $('recipeGrid').innerHTML = filtered.map((r) => `<article class="recipe-card" data-open="${escapeHtml(r.id)}" tabindex="0" role="button" aria-label="${escapeHtml(r.name)} öffnen">
      <div class="card-top"><span class="category">${escapeHtml(r.category || 'Ohne Kategorie')}</span><button class="star ${r.favorite ? 'active' : ''}" data-favorite="${escapeHtml(r.id)}" aria-label="Favorit umschalten">${r.favorite ? '★' : '☆'}</button></div>
      <h2>${escapeHtml(r.name)}</h2><p>${escapeHtml(r.description || 'Keine Beschreibung vorhanden.')}</p>
      <div class="card-meta">${r.servings ? `${r.servings} Portionen` : 'Portionen nicht angegeben'} · ${r.ingredients.length} Zutaten</div></article>`).join('');
    $('emptyState').hidden = recipes.length > 0;
    $('recipeGrid').hidden = recipes.length === 0;
    const categories = [...new Set(recipes.map(r => r.category).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'de'));
    const previous = $('categoryFilter').value;
    $('categoryFilter').innerHTML = '<option value="">Alle Kategorien</option>' + categories.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
    $('categoryFilter').value = categories.includes(previous) ? previous : '';
  }
  function openNewRecipe() {
    $('recipeForm').reset(); $('recipeId').value = ''; $('recipeServings').value = 4; $('formTitle').textContent = 'Neues Rezept'; $('recipeDialog').showModal();
  }
  function editRecipe(id) {
    const r = recipes.find(x => x.id === id); if (!r) return;
    $('recipeId').value = r.id; $('recipeName').value = r.name; $('recipeCategory').value = r.category || '';
    $('recipeServings').value = r.servings || 4; $('recipeDescription').value = r.description || '';
    $('recipeIngredients').value = r.ingredients.map(i => `${i.quantity ?? ''} | ${i.unit || ''} | ${i.name}${i.notes ? ` (${i.notes})` : ''}`).join('\n');
    $('recipeSteps').value = r.steps.map(s => s.instruction).join('\n'); $('formTitle').textContent = 'Rezept bearbeiten'; $('recipeDialog').showModal();
  }
  function parseIngredientLines(text) {
    return text.split('\n').map(line => line.trim()).filter(Boolean).map(line => {
      const parts = line.split('|').map(x => x.trim());
      if (parts.length >= 3) { const q = parts[0] === '' ? null : Number(parts[0].replace(',', '.')); return { quantity: Number.isFinite(q) ? q : null, unit: parts[1], name: parts.slice(2).join(' | '), notes: '' }; }
      return { quantity: null, unit: '', name: line, notes: '' };
    });
  }
  async function saveManualRecipe(event) {
    event.preventDefault();
    const id = $('recipeId').value || makeId();
    const old = recipes.find(r => r.id === id);
    const raw = { id, name: $('recipeName').value, category: $('recipeCategory').value || 'Ohne Kategorie', servings: Number($('recipeServings').value),
      description: $('recipeDescription').value, ingredients: parseIngredientLines($('recipeIngredients').value),
      steps: $('recipeSteps').value.split('\n').map((instruction, i) => ({ number: i + 1, instruction })), favorite: old?.favorite || false, source: old?.source || {} };
    await put(normalizeRecipe(raw)); $('recipeDialog').close(); await refresh(); setStatus('Rezept gespeichert.');
  }
  function showDetails(id) {
    const r = recipes.find(x => x.id === id); if (!r) return;
    const ingredientMarkup = r.ingredients.map(i => `<li>${i.quantity === null ? '' : `${escapeHtml(i.quantity)} `}${escapeHtml(i.unit)} ${escapeHtml(i.name)}${i.notes ? ` <span class="muted">(${escapeHtml(i.notes)})</span>` : ''}</li>`).join('');
    const stepsMarkup = r.steps.map(s => `<li>${escapeHtml(s.instruction)}</li>`).join('');
    $('detailContent').innerHTML = `<div class="detail-header"><div><p class="eyebrow">${escapeHtml(r.category)}</p><h2>${escapeHtml(r.name)}</h2></div><button class="icon-button" data-close="detailDialog" aria-label="Schließen">×</button></div>
      <p class="detail-description">${escapeHtml(r.description)}</p><p class="muted">${r.servings || '–'} Portionen · ${r.ingredients.length} Zutaten</p>
      <div class="detail-columns"><section><h3>Zutaten</h3><label class="muted">Portionen <input id="detailServings" type="number" min="1" max="100" value="${r.servings || 4}" style="display:inline-block;width:75px;margin-left:8px;padding:6px;background:#111;border:1px solid #444;border-radius:7px"></label><ul class="ingredient-list" id="scaledIngredients">${ingredientMarkup}</ul></section><section><h3>Zubereitung</h3><ol class="step-list">${stepsMarkup}</ol></section></div>
      <div class="detail-actions"><button class="button secondary" data-edit="${escapeHtml(r.id)}">Bearbeiten</button><button class="button secondary" data-delete="${escapeHtml(r.id)}">Löschen</button><button class="button secondary" data-toggle-favorite="${escapeHtml(r.id)}">${r.favorite ? 'Favorit entfernen' : 'Als Favorit markieren'}</button></div>`;
    $('detailDialog').showModal();
    $('detailServings').addEventListener('input', () => {
      const target = Math.max(1, Number($('detailServings').value) || 1); const base = r.servings || target;
      $('scaledIngredients').innerHTML = r.ingredients.map(i => { const amount = i.quantity === null ? null : Math.round(i.quantity * target / base * 100) / 100;
        return `<li>${amount === null ? '' : `${amount} `}${escapeHtml(i.unit)} ${escapeHtml(i.name)}${i.notes ? ` <span class="muted">(${escapeHtml(i.notes)})</span>` : ''}</li>`; }).join('');
    });
  }
  async function importPayload(payload) {
    const incoming = validateImport(payload);
    let added = 0, updated = 0;
    for (const recipe of incoming) {
      const duplicate = recipes.find(r => r.name.trim().toLocaleLowerCase('de') === recipe.name.trim().toLocaleLowerCase('de'));
      if (duplicate) { recipe.id = duplicate.id; recipe.favorite = duplicate.favorite; updated++; } else added++;
      await put(recipe);
    }
    await refresh(); setStatus(`${added} neu, ${updated} aktualisiert.`);
  }
  function exportBackup() {
    const data = { format: 'jakobs-rezeptbuch-backup', version: '1.0', exportedAt: new Date().toISOString(), recipes };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `rezeptbuch-backup-${new Date().toISOString().slice(0,10)}.json`; a.click(); URL.revokeObjectURL(url); setStatus('Backup wurde exportiert.');
  }
  async function restoreBackup(file) {
    const payload = JSON.parse(await file.text());
    if (payload?.format !== 'jakobs-rezeptbuch-backup' || !Array.isArray(payload.recipes)) throw new Error('Das ist kein gültiges Rezeptbuch-Backup.');
    if (!confirm(`Backup mit ${payload.recipes.length} Rezepten wiederherstellen? Gleichnamige Rezepte werden ersetzt.`)) return;
    for (const raw of payload.recipes) await put(normalizeRecipe(raw));
    await refresh(); setStatus('Backup wiederhergestellt.');
  }
  document.addEventListener('click', async (event) => {
    const close = event.target.closest('[data-close]'); if (close) { $(close.dataset.close).close(); return; }
    const fav = event.target.closest('[data-favorite]');
    if (fav) { event.stopPropagation(); const r = recipes.find(x => x.id === fav.dataset.favorite); if (r) { r.favorite = !r.favorite; await put(r); await refresh(); } return; }
    const open = event.target.closest('[data-open]'); if (open) { showDetails(open.dataset.open); return; }
    const edit = event.target.closest('[data-edit]'); if (edit) { $('detailDialog').close(); editRecipe(edit.dataset.edit); return; }
    const del = event.target.closest('[data-delete]'); if (del && confirm('Dieses Rezept wirklich löschen?')) { await remove(del.dataset.delete); $('detailDialog').close(); await refresh(); setStatus('Rezept gelöscht.'); return; }
    const toggle = event.target.closest('[data-toggle-favorite]'); if (toggle) { const r = recipes.find(x => x.id === toggle.dataset.toggleFavorite); if (r) { r.favorite = !r.favorite; await put(r); $('detailDialog').close(); await refresh(); } }
  });
  $('recipeForm').addEventListener('submit', (e) => saveManualRecipe(e).catch(err => alert(err.message)));
  $('newRecipeBtn').addEventListener('click', openNewRecipe);
  $('emptyImportBtn').addEventListener('click', () => $('jsonDialog').showModal());
  $('importBtn').addEventListener('click', () => $('jsonDialog').showModal());
  $('jsonForm').addEventListener('submit', async (e) => { e.preventDefault(); try { await importPayload(JSON.parse($('jsonInput').value)); $('jsonInput').value = ''; $('jsonDialog').close(); } catch (err) { alert(`Import fehlgeschlagen: ${err.message}`); } });
  $('searchInput').addEventListener('input', render); $('categoryFilter').addEventListener('change', render); $('favoritesOnly').addEventListener('change', render);
  $('backupBtn').addEventListener('click', exportBackup);
  $('restoreBtn').addEventListener('click', () => $('restoreFile').click());
  $('restoreFile').addEventListener('change', async (e) => { const file = e.target.files[0]; if (!file) return; try { await restoreBackup(file); } catch (err) { alert(`Wiederherstellung fehlgeschlagen: ${err.message}`); } e.target.value = ''; });
  $('importFile').addEventListener('change', async (e) => { const file = e.target.files[0]; if (!file) return; try { await importPayload(JSON.parse(await file.text())); } catch (err) { alert(`Import fehlgeschlagen: ${err.message}`); } e.target.value = ''; });
  openDatabase().then(async (database) => { db = database; await refresh(); }).catch(err => { setStatus(err.message); alert(err.message); });
})();
