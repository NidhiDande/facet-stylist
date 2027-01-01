// "Save look", the saved list, and "See it on me".
import { el, photo, linkTo, picks } from './shopping.js';
import { token, user, signIn } from './account.js';
const $ = id => document.getElementById(id), DAY = 864e5;
let state, changed, tryon = false, mine = null, look = null;
export const onScreen = []; // the real products in each look on the page
const bare = u => u.split('?')[0], idOf = ps => ps.map(p => bare(p.url)).join('|');
const saved = () => state().saved;

export function setupSaved(getState, onChange, canTry) {
  state = getState; changed = onChange; tryon = canTry;
  $('tryAdult').addEventListener('change', ready);
  $('tryPhoto').addEventListener('change', async e => { try { usePhoto(await shrink(e.target.files[0])); } catch { $('tryNote').textContent = 'That photo would not open. Try a JPG or PNG.'; } e.target.value = ''; });
  $('tryGo').addEventListener('click', go);
  $('tryClose').addEventListener('click', () => $('tryon').close());
}
export function buttons(i) {
  const ps = onScreen[i];
  const on = saved().some(l => l.id === idOf(ps));
  const save = el('button', { type: 'button', className: 'btn', textContent: on ? 'Saved' : 'Save look', ariaPressed: String(on) });
  save.addEventListener('click', () => { const id = idOf(ps), had = saved().some(l => l.id === id); had ? remove(id) : add(id, ps); });
  const out = [save];
  if (tryon) { const t = el('button', { type: 'button', className: 'btn ghost', textContent: 'See it on me' }); t.addEventListener('click', () => openTry(ps)); out.push(t); }
  return out;
}
function refresh() { document.querySelectorAll('[data-do]').forEach(d => { if (onScreen[d.dataset.do]) d.replaceChildren(...buttons(+d.dataset.do)); }); showSaved(); changed(); }
function add(id, ps) {
  state().saved = [{ id, at: Date.now(), style: state().theme, pieces: ps.map(({ idea, style, title, url, shop, image }) => ({ idea, style, title, url, shop, image, at: Date.now() })) }, ...saved()].slice(0, 60);
  refresh();
}
function remove(id) { state().saved = saved().filter(l => l.id !== id); refresh(); }

// Shop details older than a day are looked up again; if a piece is gone, its link stays without the photo.
async function renew(p, box) {
  p.at = Date.now();
  const now = (await picks(p.idea, 20, p.style).catch(() => [])).find(x => bare(x.url) === bare(p.url));
  p.image = now?.image || ''; if (now) p.title = now.title;
  box.replaceChildren(...face(p)); changed();
}
const face = p => [el('a', { ...linkTo(p), ariaLabel: `${p.title} at ${p.shop}` }, ...(p.image && Date.now() - p.at < DAY ? [photo(p, 400)] : [el('span', { textContent: p.title })]))];
export function showSaved() {
  $('savedNote').textContent = saved().length ? (user() ? 'Kept in your account, on every device you sign in to.' : 'Kept in this browser.' + ($('signIn').hidden ? '' : ' Sign in with Google to keep them on every device.')) : 'Nothing saved yet. Press "Save look" on any outfit you like.';
  $('savedList').replaceChildren(...saved().map(l => {
    const shots = el('div', { className: 'shots' }, ...l.pieces.filter(p => /^https:\/\//.test(p.url)).map(p => { const d = el('div', {}, ...face(p)); if (Date.now() - p.at > DAY) renew(p, d); return d; }));
    const drop = el('button', { type: 'button', className: 'link', textContent: 'Remove' });
    drop.addEventListener('click', () => remove(l.id));
    const act = tryon ? [el('button', { type: 'button', className: 'btn ghost', textContent: 'See it on me' })] : [];
    act[0]?.addEventListener('click', () => openTry(l.pieces));
    return el('article', { className: 'card' }, shots, el('div', { className: 'body' }, el('ul', {}, ...l.pieces.map(p => el('li', {}, el('div', {}, el('a', { ...linkTo(p), textContent: p.title }), el('span', { textContent: `Seen at ${p.shop}` }))))), el('div', { className: 'do' }, ...act, drop)));
  }));
}

// ---- See it on me
export async function shrink(file) {
  const img = await createImageBitmap(file), k = Math.min(1, 1280 / Math.max(img.width, img.height)), c = document.createElement('canvas');
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', .88);
}
export function usePhoto(url) { mine = url; $('tryMe').src = url; $('tryMe').hidden = false; $('tryNote').textContent = ''; ready(); }
const ready = () => { $('tryGo').disabled = !(mine && $('tryAdult').checked); };
function openTry(ps) {
  look = ps;
  $('tryPieces').replaceChildren(...ps.filter(p => p.image).map(p => photo(p, 300)));
  $('tryOut').hidden = $('trySave').hidden = true;
  $('tryNote').textContent = '';
  $('tryGo').textContent = user() ? 'Make my picture' : 'Sign in with Google';
  if (!user()) $('tryNote').textContent = 'Sign in first, so we can keep count of your free pictures.';
  ready(); if (!user()) $('tryGo').disabled = false;
  $('tryon').showModal();
}
async function go() {
  if (!user()) return signIn();
  const { prefs, country } = state(), wearing = look;
  $('tryGo').disabled = true; $('tryon').classList.add('busy');
  $('tryNote').textContent = 'Making your picture. This takes a minute or two.';
  try {
    const res = await fetch('api/tryon', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + await token() },
      body: JSON.stringify({ adult: $('tryAdult').checked, photo: mine, country, fit: prefs.size === 'plus' ? 'plus size' : prefs.height === 'average' ? '' : prefs.height, pieces: wearing.map(p => ({ idea: p.idea, style: p.style || '', url: bare(p.url) })) }) });
    const d = await res.json();
    if (!res.ok) throw Object.assign(new Error(d.error), { friendly: true });
    if (look !== wearing) return;
    $('tryOut').src = $('trySave').href = d.image; $('tryOut').hidden = $('trySave').hidden = false;
    $('tryNote').textContent = 'Made by AI, so fit and fabric can differ in real life. We do not keep this picture: download it if you like it.';
  } catch (e) { $('tryNote').textContent = e.friendly ? e.message : 'The picture could not be made. Check your internet and try again.'; }
  finally { $('tryon').classList.remove('busy'); ready(); }
}
