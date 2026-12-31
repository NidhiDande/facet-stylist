import { TRAITS, STYLES, OCCASIONS, PALETTES, NECKLINES, LIMITS, BODIES, SHAPES, HEIGHTS, SIZES, shapeFrom, heightFrom } from './data.js';
import { position, rankStyles, matchIcons, reasons, toTraits, buildLooks, explain } from './engine.js';
import { drawLook, dressForm, dyes } from './garments.js';
import { shopReady, setupShop, openShop } from './shopping.js';
import { guessCountry } from './countries.js';
import { readFace } from './face.js';

const $ = id => document.getElementById(id);
const START = {
  source: 'example', theme: 'uptown', unit: 'cm', tape: {}, place: 'c', tone: 'cool',
  traits: { jaw: .4, chin: .3, eyes: .35, brows: .55, lips: .5, length: .3, scale: .3 },
  prefs: { depth: 1, limits: LIMITS.map(l => l[0]), shape: 'hourglass', height: 'petite', size: 'mid', bodies: ['bust'], hidden: [] },
};
let S, shops = false;
try { S = JSON.parse(localStorage.getItem('facet-2')); } catch {}
S = { country: guessCountry(), ...START, ...S };

const style = id => STYLES.find(s => s.id === id);
const list = a => a.join(' and ');

// Left half drawn in curves, right half in straight lines.
function muse() {
  $('muse').innerHTML = `
  <path d="M260 70C150 62 92 140 98 250C102 330 58 380 66 460C70 510 90 540 110 560H260Z" fill="#6b3a2a"/>
  <path d="M260 70L372 98L420 210L404 340L432 560H260Z" fill="#241217"/>
  <path d="M218 380V460C190 486 120 490 84 560H260V380Z" fill="#e3a98c"/><path d="M260 380H306V452L420 496L452 560H260Z" fill="#c98a6e"/>
  <path d="M260 134C176 134 150 204 156 280C162 356 206 414 260 416Z" fill="#f2c2a6"/>
  <path d="M260 134L340 158L366 236L356 330L300 402L260 416Z" fill="#dca284"/>
  <path d="M260 84C160 84 124 170 136 290C160 240 176 190 260 158Z" fill="#7d4634"/><path d="M260 84L364 118L394 290L362 214L260 158Z" fill="#331a20"/>
  <path d="M130 168C160 96 210 78 260 78V112C214 112 172 132 148 186Z" fill="var(--pop)"/><path d="M260 78L352 100L392 176L372 190L336 132L260 112Z" fill="var(--deep)"/>
  <g transform="translate(150 130) rotate(-32)" fill="var(--pop)" stroke="#0003" stroke-width="2"><path d="M0 0C-22-30-56-24-50 4C-48 28-20 20 0 0C22-30 56-24 50 4C48 28 20 20 0 0Z"/><circle r="9"/></g>
  <path d="M180 238C196 226 216 226 232 236" fill="none" stroke="#5b3023" stroke-width="7" stroke-linecap="round"/><path d="M284 238L316 216L350 230" fill="none" stroke="#1d0d11" stroke-width="8"/>
  <path d="M180 270C190 250 220 250 232 272C218 286 194 286 180 270Z" fill="#fff"/><circle cx="207" cy="268" r="12" fill="#5b3023"/><path d="M178 270C190 247 222 247 234 272" fill="none" stroke="#2b1410" stroke-width="5" stroke-linecap="round"/>
  <path d="M284 274L304 260L352 256L326 278Z" fill="#fff"/><circle cx="317" cy="267" r="10" fill="#1d0d11"/><path d="M282 274L304 258L360 248" fill="none" stroke="#1d0d11" stroke-width="6"/>
  <path d="M260 316C250 322 242 318 244 310" fill="none" stroke="#b9775c" stroke-width="4" stroke-linecap="round"/><path d="M260 316L276 308L268 262" fill="none" stroke="#a86a50" stroke-width="4"/>
  <circle cx="186" cy="322" r="24" fill="#ef8f8a" opacity=".45"/><path d="M300 344L354 296L348 326Z" fill="#a9553f" opacity=".45"/>
  <path d="M260 348C246 338 226 350 218 360C230 380 246 382 260 380Z" fill="#dd6272"/><path d="M260 348L276 341L304 356L280 378L260 380Z" fill="#a3142f"/><path d="M218 360C236 364 250 360 260 362L304 356" fill="none" stroke="#6d0f22" stroke-width="3"/>
  <circle cx="150" cy="352" r="11" fill="#fff8ee"/><path d="M364 330L376 392L354 392Z" fill="var(--pop)"/>
  <path d="M84 560C100 504 160 500 206 470C222 500 244 510 260 512V560Z" fill="#fff6f4"/><path d="M206 470C196 520 236 536 260 512C250 494 226 486 206 470Z" fill="#fff" stroke="#0002" stroke-width="2"/>
  <path d="M260 512L306 452L338 474L300 560H260Z" fill="#f6f3f1"/><path d="M322 460L452 496L470 560H290Z" fill="#241217"/><path d="M322 460L352 512L318 520L290 560L300 500Z" fill="#40232b"/>`;
}

function radios(box, name, items, value, type = 'radio') {
  box.innerHTML = items.map(([id, label]) => `<label><input type="${type}" name="${name}" id="${name}-${id}" value="${id}" ${[].concat(value).map(String).includes(String(id)) ? 'checked' : ''}>${label}</label>`).join('');
}
function controls() {
  radios($('depth'), 'depth', NECKLINES.map((n, i) => [i, n]), S.prefs.depth);
  radios($('limits'), 'limits', LIMITS, S.prefs.limits, 'checkbox');
  radios($('bodies'), 'bodies', BODIES, S.prefs.bodies, 'checkbox');
  radios($('heights'), 'heights', HEIGHTS, S.prefs.height);
  radios($('sizes'), 'sizes', SIZES, S.prefs.size);
  radios($('units'), 'units', [['cm', 'Centimetres'], ['in', 'Inches']], S.unit);
  $('nums').innerHTML = [['bust', 'Bust'], ['waist', 'Waist'], ['hip', 'Hips'], ['height', 'Height']].map(([k, n]) => `<label for="n-${k}">${n}<input id="n-${k}" data-n="${k}" type="number" inputmode="decimal" step="any" min="1" required value="${+S.tape[k] || ''}"></label>`).join('');
  radios($('tones'), 'tones', Object.entries(PALETTES).map(([k, p]) => [k, p.name]), S.tone);
  radios($('places'), 'places', OCCASIONS, S.place);
  $('sliders').innerHTML = TRAITS.map(t => `<div class="slide"><label for="t-${t.id}">${t.name}</label><input type="range" id="t-${t.id}" data-t="${t.id}" min="0" max="100" value="${Math.round(S.traits[t.id] * 100)}"><span>${t.low}</span><span>${t.high}</span></div>`).join('');
}

const shop = p => 'https://www.google.com/search?tbm=shop&q=' + encodeURIComponent(`women's ${p.name.toLowerCase()}${['shoe', 'bag'].includes(p.kind) ? '' : (S.prefs.height === 'average' ? '' : ' ' + S.prefs.height) + (S.prefs.size === 'plus' ? ' plus size' : '')}`);
const MIX = [['second','main','dark','accent'], ['main','dark','accent','second'], ['accent','second','dark','main']];
function lookSlots(look, i) {
  const mix = [...MIX[i]], { shape, height } = S.prefs;
  // Colour placement follows the body: light goes where the eye should land.
  if (shape === 'pear') [mix[0], mix[1]] = [['second', 'main', 'accent'][i], 'dark'];
  if (shape === 'inverted') [mix[0], mix[1]] = ['dark', ['second', 'main', 'accent'][i]];
  if (height === 'petite' && i === 1) mix[1] = mix[0]; // one unbroken colour
  return look[0].kind === 'dress' ? [['main','accent','dark'][i], i === 2 ? 'accent' : 'dark', i === 1 ? 'main' : 'second']
    : look.map((p, j) => p.detail.includes('denim') ? 'denim' : mix[j]);
}

function render() {
  const t = style(S.theme), ranked = rankStyles(S.traits), at = position(S.traits);
  const root = document.documentElement.style;
  ['--soft', '--deep', '--pop'].forEach((v, i) => root.setProperty(v, t.site[i]));
  $('themeName').textContent = t.name;
  const why = reasons(S.traits, t), rank = ranked.findIndex(r => r.style === t);
  $('themeWhy').textContent = t.line + (rank < 3 && why.length ? ` It suits ${list(why)}.` : rank < 3 ? ' It suits your balanced features.' : ' Not your closest face match, so we lean on necklines that flatter you.');
  $('themes').innerHTML = ranked.map(({ style: s }, i) => `<button type="button" data-theme-id="${s.id}" aria-pressed="${s.id === S.theme}" style="background:${s.site[0]};color:${s.site[1]}">${s.name}<small>${i === 0 ? 'Best face match' : i < 3 ? 'Close match' : '&nbsp;'}</small></button>`).join('');

  const looks = buildLooks({ theme: S.theme, place: S.place, traits: S.traits, prefs: S.prefs });
  const { main, second, accent, dark } = PALETTES[S.tone];
  $('dyes').innerHTML = dyes({ main, second, accent, dark, denim: '#5f7ea6' });
  const width = { small: .94, mid: 1, plus: 1.12 }[S.prefs.size];
  $('shapes').innerHTML = SHAPES.map(s => `<button type="button" data-shape="${s.id}" aria-pressed="${s.id === S.prefs.shape}">${dressForm(s.form)}<b>${s.name}</b><span>${s.line}</span></button>`).join('');
  const ctx = { traits: S.traits, prefs: S.prefs };
  $('cards').innerHTML = looks.map((look, i) => { const why = explain(look, ctx); return `<article class="card"><svg viewBox="0 0 300 330" role="img" aria-label="Outfit: ${look.map(p => p.name).join(', ')}">${drawLook(look, lookSlots(look, i), width)}</svg>
    <div class="body"><p>${look[0].why}.</p><dl class="why"><div><dt>Face</dt><dd>${why.face}</dd></div><div><dt>Body</dt><dd>${why.body}</dd></div></dl><ul>${look.map(p => `<li>${shops ? `<button type="button" class="buy" data-shop="${p.name}">${p.name}</button>` : `<a href="${shop(p)}" target="_blank" rel="noopener">${p.name}</a>`}<button type="button" data-hide="${p.name}" aria-label="Not me: ${p.name}">Not me</button></li>`).join('')}</ul></div></article>`; }).join('')
    || '<p>You have hidden everything that fits these rules. Bring some pieces back or loosen one rule.</p>';
  $('finish').textContent = `Finish with: ${t.finish.toLowerCase()}.`;
  $('restore').hidden = !S.prefs.hidden.length;
  $('restore').textContent = `Bring back ${S.prefs.hidden.length} hidden ${S.prefs.hidden.length === 1 ? 'piece' : 'pieces'}`;
  const shape = SHAPES.find(s => s.id === S.prefs.shape), tall = HEIGHTS.find(h => h[0] === S.prefs.height);
  $('tips').innerHTML = [[0, shape.name, shape.tip], ...(tall[2] ? [tall] : []), ...BODIES.filter(b => S.prefs.bodies.includes(b[0]))].map(b => `<li><b>${b[1]}:</b> ${b[2]}</li>`).join('');

  $('faceNote').textContent = { example: 'This is an example face. Add your photo or move the sliders to make it yours.', photo: 'Read from your photo. If something looks off, move its slider.', manual: 'Set by you. Every change updates your matches.' }[S.source];
  const px = v => 13 + v * 74, py = v => 91 - v * 80;
  $('map').innerHTML = STYLES.map(s => `<b class="${s.id === S.theme ? 'on' : ''}" style="left:${px(s.x)}%;top:${py(s.y)}%">${s.name}</b>`).join('')
    + `<i style="left:50%;top:4%">Bold</i><i style="left:50%;top:97%">Delicate</i><i style="left:6%;top:47%">Soft</i><i style="left:94%;top:47%">Sharp</i><em style="left:${px(at.x)}%;top:${py(at.y)}%" role="img" aria-label="You are here"></em>`;
  // Icons sit between where her features land and the theme she picked.
  const mid = { x: (at.x + t.x) / 2, y: (at.y + t.y) / 2 };
  $('iconList').innerHTML = matchIcons(mid).map(i => { const s = style(i.style); return `<article style="background:${s.site[1]};color:#fff"><h3>${i.name}</h3><p>${i.borrow}</p><p class="small">${s.name}</p></article>`; }).join('');
  try { localStorage.setItem('facet-2', JSON.stringify(S)); } catch {}
}

function start(saved) {
  if (saved?.traits) S = { country: guessCountry(), ...saved };
  setupShop(() => S, render);
  shopReady().then(ok => { if (!ok) return; shops = true; $('shopLine').textContent = 'Tap a name to see real ones from shops that deliver to you.'; render(); });
  muse(); controls(); render();
}

$('rules').addEventListener('submit', e => e.preventDefault());
document.addEventListener('change', e => {
  const { name, value, id } = e.target;
  if (name === 'depth') S.prefs.depth = +value;
  else if (name === 'limits' || name === 'bodies') S.prefs[name] = [...document.querySelectorAll(`[name=${name}]:checked`)].map(x => x.value);
  else if (name === 'heights') S.prefs.height = value;
  else if (name === 'sizes') S.prefs.size = value;
  else if (name === 'units') {
    const k = value === S.unit ? 1 : value === 'cm' ? 2.54 : 1 / 2.54;
    for (const n of Object.keys(S.tape)) if (S.tape[n]) S.tape[n] = Math.round(S.tape[n] * k * 10) / 10;
    S.unit = value; controls(); $('units-' + value).focus({ preventScroll: true });
  }
  else if (name === 'tones') S.tone = value;
  else if (name === 'places') S.place = value;
  else if (id === 'photo') return onPhoto(e.target);
  else return;
  render();
});
$('tape').addEventListener('input', e => { if (e.target.dataset.n) S.tape[e.target.dataset.n] = parseFloat(e.target.value) || ''; });
$('tape').addEventListener('submit', e => {
  e.preventDefault();
  const k = S.unit === 'in' ? 2.54 : 1, m = Object.fromEntries(['bust', 'waist', 'hip', 'height'].map(n => [n, S.tape[n] * k]));
  if (['bust', 'waist', 'hip'].some(n => !(m[n] >= 45 && m[n] <= 220)) || !(m.height >= 120 && m.height <= 215)) {
    $('tapeOut').textContent = 'One of those numbers looks off. Check that you picked the right unit.';
    return;
  }
  S.prefs.shape = shapeFrom(m); S.prefs.height = heightFrom(m.height);
  controls(); render();
  const s = SHAPES.find(x => x.id === S.prefs.shape);
  $('tapeOut').textContent = `You are closest to ${s.name.toLowerCase()}, ${S.prefs.height} height. If another form feels more like you, pick that one.`;
});
$('sliders').addEventListener('input', e => { S.traits[e.target.dataset.t] = e.target.value / 100; S.source = S.source === 'photo' ? 'photo' : 'manual'; render(); });
document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.shop) openShop(b.dataset.shop);
  else if (b.dataset.themeId) { S.theme = b.dataset.themeId; render(); document.querySelector(`[data-theme-id=${S.theme}]`).focus({ preventScroll: true }); }
  else if (b.dataset.shape) { S.prefs.shape = b.dataset.shape; const x = $('shapes').scrollLeft; render(); $('shapes').scrollLeft = x; document.querySelector(`[data-shape=${S.prefs.shape}]`).focus({ preventScroll: true }); }
  else if (b.dataset.hide) { S.prefs.hidden.push(b.dataset.hide); render(); $('restore').focus({ preventScroll: true }); }
  else if (b.id === 'restore') { S.prefs.hidden = []; render(); }
});

async function onPhoto(input) {
  const [file] = input.files;
  if (!file) return;
  $('status').textContent = 'Reading your features. The first photo can take a few seconds.';
  try {
    const { raw, smiling } = await readFace(file, $('shot'));
    S.traits = toTraits(raw, smiling);
    S.source = 'photo';
    S.theme = rankStyles(S.traits)[0].style.id;
    $('shot').hidden = false;
    controls(); render();
    $('status').textContent = `Done. Your closest theme is ${style(S.theme).name}.${smiling ? ' We allowed for your smile, but a relaxed face reads more accurately.' : ''}`;
    $('looks').scrollIntoView();
  } catch (e) {
    if (!e.friendly) console.error(e);
    $('status').textContent = e.friendly ? e.message : 'The photo reader could not start here. You can set your features with the sliders below.';
  }
  input.value = '';
}

const hot = window.claude?.hot;
hot?.snapshot?.(() => S);
hot?.ready ? hot.ready(start) : start(hot?.data);
