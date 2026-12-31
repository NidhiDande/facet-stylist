import { TRAITS, STYLES, OCCASIONS, PALETTES, NECKLINES, LIMITS, BODIES, SHAPES, HEIGHTS, SIZES, shapeFrom, heightFrom } from './data.js';
import { position, rankStyles, matchIcons, reasons, toTraits, buildLooks, explain, allowed, score } from './engine.js';
import { PIECES, FRESH } from './pieces.js';
import { shopReady, setupShop, openShop, picks, price, photo, linkTo, tile, elsewhere, el } from './shopping.js';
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

// The three looks on screen, filled with real products as the shops answer.
let filling = 0, timer;
function fill(looks) {
  clearTimeout(timer);
  const mine = ++filling;
  timer = setTimeout(async () => {
    const used = new Set();
    const fresh = l => { const p = l.find(x => !used.has(x.title)) || l[0]; if (p) used.add(p.title); return p; };
    await Promise.all(looks.flatMap((look, i) => look.map(async (idea, j) => {
      const found = await picks(idea.name).catch(() => []);
      if (mine !== filling) return;
      const p = fresh(found), at = document.querySelector(`[data-shot="${i}-${j}"]`), row = document.querySelector(`[data-row="${i}-${j}"]`);
      if (!p) { at.remove(); row.querySelector('span').textContent = 'Nothing in the shops follows your rules today'; return; }
      const a = el('a', { ...linkTo(p), ariaLabel: `${p.title} at ${p.shop}` }, photo(p, j ? 300 : 700));
      at.replaceChildren(a);
      row.replaceChildren(el('a', { ...linkTo(p), textContent: p.title }), el('span', { textContent: `Available at ${p.shop}, ${price(p)}` }));
      if (j) return;
      document.querySelector(`[data-face="${i}"]`).textContent = explain([{ ...idea, neck: p.facts.neck || idea.neck }, ...look.slice(1)], S).face;
      $('muse').children[i]?.replaceChildren(el('a', linkTo(p), photo(p, 700), el('b', { textContent: p.title }), el('span', { textContent: `${p.shop}, ${price(p)}` })));
    })));
  }, 250);
}

// Everything in the chosen style, by type of clothing.
let kind = 'top', mood = 'mine', styled = 0, near = false, styleTimer;
function fillStyle() {
  clearTimeout(styleTimer);
  const mine = ++styled;
  if (!shops || !near) return;
  styleTimer = setTimeout(async () => {
    const ctx = { theme: S.theme, traits: S.traits, prefs: S.prefs }, name = style(S.theme).name;
    const ideas = (mood === 'mine' ? PIECES.filter(p => p.styles.includes(S.theme)) : FRESH.filter(p => p.mood === mood)).filter(p => p.kind === kind && allowed(p, S.prefs)).sort((a, b) => score(a, ctx) - score(b, ctx)).slice(0, mood === 'mine' ? 4 : 6);
    $('styleGrid').replaceChildren();
    $('styleNote').textContent = 'Looking through real shops.';
    $('styleAlso').replaceChildren(ideas.length ? elsewhere(ideas[0].name) : '');
    let failed = 0;
    const lists = await Promise.all(ideas.map(p => picks(p.name, 3).catch(() => { failed++; return []; })));
    if (mine !== styled) return;
    const seen = new Set(), out = [];
    for (let n = 0; n < 10; n++) lists.forEach((l, i) => { if (l[n] && !seen.has(l[n].title) && out.length < 12) { seen.add(l[n].title); out.push([l[n], ideas[i]]); } });
    $('styleGrid').replaceChildren(...out.map(([p, idea]) => tile(p, mood === 'mine' || idea.styles.includes(S.theme) ? `${{ mine: 'Matches', trend: 'In trend, and matches', offbeat: 'Offbeat, and matches' }[mood]} your ${name} style` : mood === 'trend' ? 'In trend' : 'Offbeat pick')));
    $('styleNote').textContent = out.length ? '' : failed ? 'The shops did not answer. Try again in a moment.' : 'Nothing here follows all your rules. Try another type or loosen one rule.';
  }, 250);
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
  $('shapes').innerHTML = SHAPES.map(s => `<button type="button" data-shape="${s.id}" aria-pressed="${s.id === S.prefs.shape}"><b>${s.name}</b><span>${s.line}</span></button>`).join('');
  const ctx = { traits: S.traits, prefs: S.prefs };
  $('cards').innerHTML = looks.map((look, i) => { const why = explain(look, ctx); return `<article class="card">${shops ? `<div class="shots">${look.map((p, j) => `<div data-shot="${i}-${j}"></div>`).join('')}</div>` : ''}
    <div class="body"><p class="match">Matches your ${t.name} style</p><dl class="why"><div><dt>Face</dt><dd data-face="${i}">${why.face}</dd></div><div><dt>Body</dt><dd>${why.body}</dd></div></dl><ul>${look.map((p, j) => `<li>${shops ? `<div data-row="${i}-${j}"><b>${p.name}</b><span>Finding it in shops</span></div><button type="button" class="buy" data-shop="${p.name}" aria-label="More like ${p.name}">More</button>` : `<a href="${shop(p)}" target="_blank" rel="noopener">${p.name}</a>`}<button type="button" data-hide="${p.name}" aria-label="Not me: ${p.name}">Not me</button></li>`).join('')}</ul></div></article>`; }).join('')
    || '<p>You have hidden everything that fits these rules. Bring some pieces back or loosen one rule.</p>';
  if (shops) {
    if ($('muse').children.length !== 3) $('muse').replaceChildren(...[0, 1, 2].map(() => el('div')));
    fill(looks);
  }
  $('style').hidden = !shops;
  $('styleName').textContent = `Shop ${t.name}`;
  radios($('moods'), 'moods', [['mine', 'My style'], ['trend', 'In trend'], ['offbeat', 'Offbeat']], mood);
  radios($('kinds'), 'kinds', [['top', 'Tops'], ['dress', 'Dresses'], ['bottom', 'Skirts and trousers'], ['shoe', 'Shoes'], ['bag', 'Bags']], kind);
  fillStyle();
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
  shopReady().then(ok => { if (!ok) return; shops = true; $('shopLine').textContent = 'Clothes come live from the shops named beside them. You buy from the shop, and it handles delivery and returns. We check descriptions, not photos, so look before you buy.'; render();
    new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { near = true; o.disconnect(); fillStyle(); } }, { rootMargin: '600px' }).observe($('style')); });
  controls(); render();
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
  else if (name === 'kinds') { kind = value; fillStyle(); return; }
  else if (name === 'moods') { mood = value; fillStyle(); return; }
  else if (id === 'photo' || id === 'photo2') return onPhoto(e.target.files[0], e.target);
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
  $('tapeOut').textContent = `You are closest to ${s.name.toLowerCase()}, ${S.prefs.height} height. If another shape feels more like you, pick that one.`;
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

const say = text => { $('status').textContent = $('status2').textContent = text; };
async function onPhoto(file, input) {
  if (!file) return;
  const here = input?.id !== 'photo'; // added beside the sliders, so stay there
  say('Reading your features. The first photo can take a few seconds.');
  try {
    const { raw, smiling } = await readFace(file, $('shot'));
    S.traits = toTraits(raw, smiling);
    S.source = 'photo';
    S.theme = rankStyles(S.traits)[0].style.id;
    $('shot').hidden = false;
    controls(); render();
    say(`Done. Your closest theme is ${style(S.theme).name}.${smiling ? ' We allowed for your smile, but a relaxed face reads more accurately.' : ''}`);
    $('photoBtn').textContent = 'Try another photo';
    $('toLooks').hidden = false;
    if (!here) $('looks').scrollIntoView();
  } catch (e) {
    if (!e.friendly) console.error(e);
    say(e.friendly ? e.message : 'The photo reader could not start here. You can set your features with the sliders below.');
  }
  if (input) input.value = '';
}

for (const type of ['dragover', 'dragleave', 'drop']) $('drop').addEventListener(type, e => {
  e.preventDefault();
  $('drop').classList.toggle('over', type === 'dragover');
  if (type === 'drop') onPhoto(e.dataTransfer.files[0]);
});

const hot = window.claude?.hot;
hot?.snapshot?.(() => S);
hot?.ready ? hot.ready(start) : start(hot?.data);
