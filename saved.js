// "Save look", the saved list, and "See it on me".
import { el, photo, linkTo, picks } from './shopping.js';
import { token, user, signIn } from './account.js';
import { covered } from './check.js';
import { headless, keepHer } from './onme.js';
import { warmUp } from './face.js';
const $ = id => document.getElementById(id), DAY = 864e5;
let state, changed, tryon = false, mine = null, look = null, style = null;
export const onScreen = []; // the real products in each look on the page
const bare = u => u.split('?')[0], idOf = ps => ps.map(p => bare(p.url)).join('|');
const saved = () => state().saved;

export const allowTry = on => { tryon = on; };
export function setupSaved(getState, onChange) {
  state = getState; changed = onChange;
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
  if (tryon && worn(ps).every(p => !p.facts || covered(p))) { const t = el('button', { type: 'button', className: 'btn ghost', textContent: 'See it on me' }); t.addEventListener('click', () => openTry(ps)); out.push(t); }
  else if (tryon) { // say why, instead of leaving the button out
    const t = el('button', { type: 'button', className: 'link', textContent: 'Try-on needs a covered look. Show me those' });
    t.addEventListener('click', () => $('covers-modest').click()); out.push(t);
  }
  return out;
}
function refresh() { document.querySelectorAll('[data-do]').forEach(d => { if (onScreen[d.dataset.do]) d.replaceChildren(...buttons(+d.dataset.do)); }); showSaved(); changed(); }
function add(id, ps) {
  state().saved = [{ id, at: Date.now(), style: state().theme, pieces: ps.map(({ idea, style, title, url, shop, image, from }) => ({ idea, style, title, url, shop, image, from, at: Date.now() })) }, ...saved()].slice(0, 60);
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
export async function shrink(file, most = 1280) {
  const img = await createImageBitmap(file), k = Math.min(1, most / Math.max(img.width, img.height)), c = document.createElement('canvas');
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return most === 1280 ? c.toDataURL('image/jpeg', .88) : new Promise(ok => c.toBlob(ok, 'image/jpeg', .92));
}
export function usePhoto(url) { mine = url; $('tryMe').src = url; $('tryMe').hidden = false; $('tryNote').textContent = ''; ready(); }
const ready = () => { $('tryGo').disabled = !(mine && $('tryAdult').checked); };
const worn = ps => ps.filter(p => p.image).slice(0, 3); // the AI takes her photo and three more, so the bag stays out
export const canTry = () => tryon;
export function openTry(ps, hair = null) {
  look = ps; style = hair;
  $('tryTitle').textContent = hair ? hair.name : 'See it on me';
  $('tryPick').textContent = hair ? 'Choose a clear face photo' : 'Choose a full-length photo';
  $('tryPieces').replaceChildren(...worn(ps).map(p => photo(p, 300)));
  $('tryOut').hidden = $('trySave').hidden = true;
  $('tryNote').textContent = '';
  $('tryGo').textContent = user() ? 'Make my picture' : 'Sign in with Google';
  if (!user()) $('tryNote').textContent = 'Sign in first, so we can keep count of your free pictures.';
  ready(); if (!user()) $('tryGo').disabled = false;
  $('tryon').showModal(); warmUp();
}
async function go() {
  if (!user()) return signIn();
  const { prefs, country } = state(), wearing = look, hair = style, photo = mine;
  $('tryGo').disabled = true; $('tryon').classList.add('busy');
  $('tryNote').textContent = 'Making your picture. This can take a minute.';
  try {
    const form = new FormData();
    const own = await (await fetch(photo)).blob(), bit = await createImageBitmap(own);
    form.append('shape', bit.width / bit.height); bit.close();
    form.append('photo', await shrink(own, 508), 'me.jpg');
    form.append('adult', $('tryAdult').checked);
    if (hair) form.append('hair', hair.id);
    else { const heads = []; for (const p of worn(wearing)) heads.push(await headless(p.image, p.kind)); form.append('country', country); form.append('fit', prefs.height === 'average' ? '' : prefs.height); form.append('pieces', JSON.stringify(worn(wearing).map((p, i) => ({ ...heads[i], idea: p.idea, url: bare(p.url), style: p.style || '', ...p.from })))); }
    const res = await fetch('api/tryon', { method: 'POST', headers: { authorization: 'Bearer ' + await token() }, body: form });
    if (!res.ok) throw Object.assign(new Error((await res.json()).error), { friendly: true });
    $('tryNote').textContent = 'Almost done: putting your own face back.';
    const image = await keepHer(photo, await res.text(), !!hair);
    if (!image) throw Object.assign(new Error('The AI drew someone else, so we are not showing it. Press again, or use a photo where you stand straight and face the camera.'), { friendly: true });
    if (style !== hair) return;
    if (look !== wearing) return;
    $('tryOut').src = $('trySave').href = image; $('tryOut').hidden = $('trySave').hidden = false;
    $('tryNote').textContent = (hair ? 'Made by AI, so treat it as an idea and show it to your stylist.' : 'This is your own photo with the clothes changed by AI, so the fit and the fabric can look a little different in real life. The bag is not included.') + ' We do not keep this picture: download it if you like it.';
  } catch (e) { $('tryNote').textContent = e.friendly ? e.message : 'The picture could not be made. Check your internet and try again.'; }
  finally { $('tryon').classList.remove('busy'); ready(); }
}
