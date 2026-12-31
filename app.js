import { TRAITS, STYLES, OCCASIONS, PALETTES, NECKLINES, LIMITS, BODIES, SHAPES, HEIGHTS, SIZES, shapeFrom, heightFrom } from './data.js';
import { position, rankStyles, matchIcons, reasons, toTraits, buildLooks, explain, explainProduct, clash, allowed, score } from './engine.js';
import { PIECES, FRESH } from './pieces.js';
import { shopReady, setupShop, openShop, picks, price, photo, linkTo, tile, elsewhere, el, showing, shuffle } from './shopping.js';
import { setupAccount, changed, signIn, signOut, removeAccount, user } from './account.js';
import { setupSaved, showSaved, buttons, onScreen, shrink, usePhoto } from './saved.js';
import { guessCountry } from './countries.js';
import { colourOf } from './check.js';
import { readFace, warmUp } from './face.js';

const $ = id => document.getElementById(id);
const START = {
  source: 'example', theme: 'uptown', unit: 'cm', tape: {}, place: 'c', tone: 'cool', saved: [],
  traits: { jaw: .4, chin: .3, eyes: .35, brows: .55, lips: .5, length: .3, scale: .3 },
  prefs: { depth: 1, limits: LIMITS.map(l => l[0]), shape: 'hourglass', height: 'petite', size: 'mid', bodies: ['bust'], hidden: [] },
};
let S, shops = false;
try { S = JSON.parse(localStorage.getItem('facet-2')); } catch {}
S = { country: guessCountry(), ...START, ...S };
// Fills any gap in an older or half-saved profile. Add-ons start off.
const fresh3 = s => { const full = { ...s, prefs: { ...START.prefs, ...s.prefs }, traits: { ...START.traits, ...s.traits } }; return s.v === 3 ? full : { ...full, v: 3, prefs: { ...full.prefs, depth: 1, limits: START.prefs.limits } }; };
S = fresh3(S);
const wear = () => S.wear || (['IN', 'PK', 'BD', 'LK', 'NP'].includes(S.country) ? 'both' : 'western');
let many = 3;
const dry = new Set(); // ideas the shops cannot fill right now, swapped for the next best

const style = id => STYLES.find(s => s.id === id);
const list = a => a.join(' and ');

function radios(box, name, items, value, type = 'radio') {
  box.innerHTML = items.map(([id, label]) => `<label><input type="${type}" name="${name}" id="${name}-${id}" value="${id}" ${[].concat(value).map(String).includes(String(id)) ? 'checked' : ''}>${label}</label>`).join('');
}
function controls() {
  radios($('depth'), 'depth', NECKLINES.map((n, i) => [i, n]), S.prefs.depth);
  radios($('limits'), 'limits', LIMITS, LIMITS.map(l => l[0]).filter(l => !S.prefs.limits.includes(l)), 'checkbox');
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
    const used = new Set(), shopsUsed = {}, empty = [];
    await Promise.all(looks.map(async (look, i) => {
      const lists = await Promise.all(look.map(idea => picks(idea.name, 4).catch(e => { console.error(e); return Object.assign([], { failed: true }); })));
      if (mine !== filling) return;
      lists.forEach((l, j) => { if (!l.length && !l.failed && dry.size < 8) empty.push(look[j].name); });
      const colours = [], real = [];
      look.forEach((idea, j) => {
        // Each piece must suit her and sit well with the colours already in this outfit.
        const cost = p => p.rank + clash(colourOf(p.title), colours) + (shopsUsed[p.shop] || 0) * .25 + (used.has(p.title) ? 9 : 0);
        const p = lists[j].reduce((a, b) => !a || cost(b) < cost(a) ? b : a, null);
        const at = document.querySelector(`[data-shot="${i}-${j}"]`), row = document.querySelector(`[data-row="${i}-${j}"]`);
        if (!p) { at.remove(); row.querySelector('span').textContent = lists[j].failed ? 'The shops did not answer. Reload to try again.' : 'Nothing in the shops fits your choices today'; return; }
        real.push({ ...p, idea: idea.name });
        used.add(p.title); showing(p); shopsUsed[p.shop] = (shopsUsed[p.shop] || 0) + 1;
        colours.push(colourOf(p.title));
        at.replaceChildren(el('a', { ...linkTo(p), ariaLabel: `${p.title} at ${p.shop}` }, photo(p, j ? 300 : 700)));
        row.replaceChildren(el('a', { ...linkTo(p), textContent: p.title }), el('span', { textContent: `Available at ${p.shop}, ${price(p)}` }));
        if (j) return;
        const why = explainProduct(p.facts, idea, look, S);
        document.querySelector(`[data-face="${i}"]`).textContent = why.face;
        document.querySelector(`[data-body="${i}"]`).textContent = why.body;
        $('muse').children[i]?.replaceChildren(el('a', linkTo(p), photo(p, 700), el('b', { textContent: p.title }), el('span', { textContent: `${p.shop}, ${price(p)}` })));
      });
      if (real.length === look.length) { onScreen[i] = real; document.querySelector(`[data-do="${i}"]`).replaceChildren(...buttons(i)); }
      const named = [...new Set(colours.filter(Boolean))], line = document.querySelector(`[data-colour="${i}"]`);
      if (colours[0] && named.length) {
        line.textContent = named.length === 1 ? `All ${named[0]}, for one long line.` : `${named[0][0].toUpperCase() + named[0].slice(1)} leads, with ${list(named.slice(1))} to balance it.`;
        line.parentElement.hidden = false;
      }
    }));
    if (mine === filling && empty.length) { empty.forEach(n => dry.add(n)); render(); return; }
  }, 250);
}

function kindTabs() {
  const has = [['top', 'Tops'], ['dress', mood === 'festive' ? 'Suits and sarees' : 'Dresses'], ['bottom', 'Skirts and trousers'], ['shoe', 'Shoes'], ['bag', 'Bags']].filter(k => mood === 'mine' || FRESH.some(p => p.mood === mood && p.kind === k[0]));
  if (!has.some(k => k[0] === kind)) kind = 'dress';
  radios($('kinds'), 'kinds', has, kind);
}

// Everything in the chosen style, by type of clothing.
let kind = 'top', mood = 'mine', styled = 0, near = false, styleTimer;
function fillStyle() {
  clearTimeout(styleTimer);
  const mine = ++styled;
  if (!shops || !near) return;
  styleTimer = setTimeout(async () => {
    const ctx = { theme: S.theme, traits: S.traits, prefs: S.prefs }, name = style(S.theme).name;
    const ideas = (mood === 'mine' ? PIECES.filter(p => p.styles.includes(S.theme)) : FRESH.filter(p => p.mood === mood)).filter(p => p.kind === kind && allowed(p, S.prefs)).sort((a, b) => score(a, ctx) - score(b, ctx)).slice(0, 6);
    $('styleGrid').replaceChildren();
    $('styleNote').textContent = 'Looking through real shops.';
    $('styleAlso').replaceChildren(ideas.length ? elsewhere(ideas[0].name) : '');
    let failed = 0;
    const lists = await Promise.all(ideas.map(p => picks(p.name, 3).catch(() => { failed++; return []; })));
    if (mine !== styled) return;
    const seen = new Set(), out = [];
    for (let n = 0; n < 10; n++) lists.forEach((l, i) => { if (l[n] && !seen.has(l[n].title) && out.length < 18) { seen.add(l[n].title); showing(l[n]); out.push([l[n], ideas[i]]); } });
    $('styleGrid').replaceChildren(...out.map(([p, idea]) => tile(p, mood === 'mine' || idea.styles.includes(S.theme) ? `${{ mine: 'Matches', trend: 'In trend, and matches', offbeat: 'Offbeat, and matches', party: 'For parties, and matches', festive: 'Festive, and matches' }[mood]} your ${name} style` : { trend: 'In trend', offbeat: 'Offbeat pick', party: 'For parties', festive: 'For weddings and festivals' }[mood])));
    $('styleNote').textContent = out.length ? '' : failed ? 'The shops did not answer. Try again in a moment.' : 'Nothing here follows all your rules. Try another type or loosen one rule.';
  }, 250);
}

const keepAll = () => { try { localStorage.setItem('facet-2', JSON.stringify(S)); } catch {} changed(); };
function render() {
  const t = style(S.theme), ranked = rankStyles(S.traits), at = position(S.traits);
  const root = document.documentElement.style;
  ['--soft', '--deep', '--pop'].forEach((v, i) => root.setProperty(v, t.site[i]));
  $('themeName').textContent = t.name;
  const why = reasons(S.traits, t), rank = ranked.findIndex(r => r.style === t);
  $('themeWhy').textContent = t.line + (rank < 3 && why.length ? ` It suits ${list(why)}.` : rank < 3 ? ' It suits your balanced features.' : ' Not your closest face match, so we lean on necklines that flatter you.');
  $('themes').innerHTML = ranked.map(({ style: s }, i) => `<button type="button" data-theme-id="${s.id}" aria-pressed="${s.id === S.theme}" style="background:${s.site[0]};color:${s.site[1]}">${s.name}<small>${i === 0 ? 'Best face match' : i < 3 ? 'Close match' : '&nbsp;'}</small></button>`).join('');

  const looks = buildLooks({ theme: S.theme, place: S.place, wear: wear(), traits: S.traits, prefs: { ...S.prefs, hidden: [...S.prefs.hidden, ...dry] } }, many);
  radios($('wears'), 'wears', [['both', 'Both'], ['indian', 'Indian'], ['western', 'Western']], wear());
  $('wears').hidden = S.place !== 'p';
  $('more').hidden = !shops || looks.length < many || many >= 9;
  $('shapes').innerHTML = SHAPES.map(s => `<button type="button" data-shape="${s.id}" aria-pressed="${s.id === S.prefs.shape}"><b>${s.name}</b><span>${s.line}</span></button>`).join('');
  const ctx = { traits: S.traits, prefs: S.prefs };
  $('cards').innerHTML = looks.map((look, i) => { const why = explain(look, ctx); return `<article class="card">${shops ? `<div class="shots">${look.map((p, j) => `<div data-shot="${i}-${j}"></div>`).join('')}</div>` : ''}
    <div class="body"><p class="match">Matches your ${t.name} style</p><dl class="why"><div><dt>Face</dt><dd data-face="${i}">${why.face}</dd></div><div><dt>Body</dt><dd data-body="${i}">${why.body}</dd></div><div hidden><dt>Colour</dt><dd data-colour="${i}"></dd></div></dl><ul>${look.map((p, j) => `<li>${shops ? `<div data-row="${i}-${j}"><b>${p.name}</b><span>Finding it in shops</span></div><button type="button" class="buy" data-shop="${p.name}" aria-label="More like ${p.name}">More</button>` : `<a href="${shop(p)}" target="_blank" rel="noopener">${p.name}</a>`}<button type="button" data-hide="${p.name}" aria-label="Not me: ${p.name}">Not me</button></li>`).join('')}</ul><div class="do" data-do="${i}"></div></div></article>`; }).join('')
    || '<p>You have hidden everything that fits these rules. Bring some pieces back or loosen one rule.</p>';
  if (shops) {
    if ($('muse').children.length !== 3) $('muse').replaceChildren(...[0, 1, 2].map(() => el('div')));
    onScreen.length = 0;
    fill(looks);
  }
  $('style').hidden = !shops;
  $('styleName').textContent = `Shop ${t.name}`;
  radios($('moods'), 'moods', [['mine', 'My style'], ['trend', 'In trend'], ['offbeat', 'Offbeat'], ['party', 'Party'], ['festive', 'Indian festive']], mood);
  kindTabs();
  fillStyle();
  $('finish').textContent = `Finish with: ${t.finish.toLowerCase()}.`;
  $('finish').hidden = S.place === 'p';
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
  keepAll();
}

function start(saved) {
  if (saved?.traits) S = fresh3({ country: guessCountry(), ...saved });
  setupShop(() => S, render);
  shopReady().then(ok => { if (!ok) return; shops = true; $('shopLine').textContent = 'Clothes come live from the shops named beside them. You buy from the shop, and it handles delivery and returns. We check descriptions, not photos, so look before you buy.'; render();
    new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { near = true; o.disconnect(); fillStyle(); } }, { rootMargin: '600px' }).observe($('style')); });
  controls(); render();
}

$('rules').addEventListener('submit', e => e.preventDefault());
document.addEventListener('change', e => {
  const { name, value, id } = e.target;
  if (name === 'depth') S.prefs.depth = +value;
  else if (name === 'limits') S.prefs.limits = [...document.querySelectorAll('[name=limits]:not(:checked)')].map(x => x.value);
  else if (name === 'wears') S.wear = value;
  else if (name === 'bodies') S.prefs[name] = [...document.querySelectorAll(`[name=${name}]:checked`)].map(x => x.value);
  else if (name === 'heights') S.prefs.height = value;
  else if (name === 'sizes') S.prefs.size = value;
  else if (name === 'units') {
    const k = value === S.unit ? 1 : value === 'cm' ? 2.54 : 1 / 2.54;
    for (const n of Object.keys(S.tape)) if (S.tape[n]) S.tape[n] = Math.round(S.tape[n] * k * 10) / 10;
    S.unit = value; controls(); $('units-' + value).focus({ preventScroll: true });
  }
  else if (name === 'tones') S.tone = value;
  else if (name === 'places') { S.place = value; many = 3; }
  else if (name === 'kinds') { kind = value; fillStyle(); return; }
  else if (name === 'moods') { mood = value; kindTabs(); fillStyle(); return; }
  else if (id === 'photo' || id === 'photo2') return onPhoto(e.target.files[0], e.target);
  else return;
  shuffle(); dry.clear(); render();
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
  else if (b.id === 'more') { many += 3; render(); }
  else if (b.dataset.themeId) { S.theme = b.dataset.themeId; many = 3; shuffle(); render(); document.querySelector(`[data-theme-id=${S.theme}]`).focus({ preventScroll: true }); }
  else if (b.dataset.shape) { S.prefs.shape = b.dataset.shape; shuffle(); const x = $('shapes').scrollLeft; render(); $('shapes').scrollLeft = x; document.querySelector(`[data-shape=${S.prefs.shape}]`).focus({ preventScroll: true }); }
  else if (b.dataset.hide) { S.prefs.hidden.push(b.dataset.hide); render(); $('restore').focus({ preventScroll: true }); }
  else if (b.id === 'restore') { S.prefs.hidden = []; render(); }
});

const say = (head, text, links) => { $('resHead').textContent = head; $('status').textContent = text; $('status2').textContent = `${head}. ${text}`; $('resLinks').hidden = !links; };
for (const type of ['pointerdown', 'focusin']) document.addEventListener(type, e => { if (e.target.closest?.('[for^=photo],[id^=photo]')) warmUp(); });
let reading = false;
async function onPhoto(file, input) {
  if (!file || reading) return;
  reading = true;
  const here = input?.id !== 'photo'; // added beside the sliders, so stay there
  $('result').hidden = false; $('result').className = 'busy';
  $('thumb').hidden = false; $('thumb').src = URL.createObjectURL(file);
  $('thumb').onerror = () => { $('thumb').hidden = true; };
  say('Reading your features', 'The first photo can take up to a minute on slow internet.');
  try {
    const { raw, smiling } = await readFace(file, $('shot'), n => say('Reading your features', `Getting the photo reader ready: ${n}%`));
    S.traits = toTraits(raw, smiling);
    shrink(file).then(usePhoto).catch(() => {});
    S.source = 'photo';
    S.theme = rankStyles(S.traits)[0].style.id;
    shuffle(); controls(); render();
    const [best, ...near] = rankStyles(S.traits).slice(0, 3).map(r => r.style), why = reasons(S.traits, best);
    say(`Your style is ${best.name}`, `${why.length ? `It suits ${list(why)}. ` : ''}Also close: ${list(near.map(n => n.name))}.${smiling ? ' You are smiling, so try a relaxed face for a closer reading.' : ''}`, true);
    $('result').className = '';
    $('photoBtn').textContent = 'Try another photo';
    $('toLooks').hidden = false;
    if (!here) $('result').scrollIntoView({ block: 'center' });
  } catch (e) {
    if (!e.friendly) console.error(e);
    $('result').className = 'failed';
    say('That photo did not work', e.friendly ? e.message : 'The photo reader could not start in this browser. Try Chrome or Safari, or set your features with the sliders.');
  }
  if (input) input.value = '';
  reading = false;
}

for (const type of ['dragover', 'dragleave', 'drop']) $('drop').addEventListener(type, e => {
  e.preventDefault();
  $('drop').classList.toggle('over', type === 'dragover');
  if (type === 'drop') onPhoto(e.dataTransfer.files[0]);
});

const hot = window.claude?.hot;
hot?.snapshot?.(() => S);
hot?.ready ? hot.ready(start) : start(hot?.data);

// Accounts and AI try-on appear once their keys are set on the server.
const config = await fetch('api/config').then(r => r.ok ? r.json() : {}).catch(() => ({}));
const swap = next => { S = fresh3({ country: guessCountry(), ...START, ...next }); controls(); showSaved(); render(); };
$('signIn').hidden = !config.accounts;
if (config.tryon) document.querySelector('.pitch > .small').textContent = 'Your photo is read on your own device. It is only sent anywhere if you choose "See it on me".';
setupSaved(() => S, keepAll, !!config.tryon);
showSaved(); render();
$('signIn').addEventListener('click', () => signIn());
$('me').addEventListener('click', () => { $('accName').textContent = user().name; $('accNote').textContent = ''; $('account').showModal(); });
$('accClose').addEventListener('click', () => $('account').close());
$('signOut').addEventListener('click', async () => { await signOut(); $('account').close(); });
$('removeMe').addEventListener('click', async () => {
  if (!confirm('Delete your account, your style and all saved looks? This cannot be undone.')) return;
  try { await removeAccount(); $('account').close(); } catch (e) { console.error(e); $('accNote').textContent = 'Your account could not be deleted. Try again in a moment.'; }
});
setupAccount(config.accounts, {
  get: () => S,
  // Her account wins, except that looks saved here just before signing in are added to it.
  set: (data, justIn) => { const had = new Set((data.saved || []).map(l => l.id)); swap({ ...data, saved: [...(justIn ? S.saved.filter(l => !had.has(l.id)) : []), ...(data.saved || [])] }); },
  reset: () => swap({}),
  shown: u => { $('signIn').hidden = !!u; $('me').hidden = !u; $('me').textContent = u ? u.name.split(' ')[0] : ''; showSaved(); },
  say: text => { $('savedNote').textContent = text; $('saved').scrollIntoView(); },
});
