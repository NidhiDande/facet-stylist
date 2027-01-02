import { TRAITS, STYLES, ICONS, OCCASIONS, COVER, coverOf, coverRules, NECKLINES, LIMITS, BODIES, SHAPES, HEIGHTS, SIZES, sizesFrom, sizeFor, isPlus, shapeFrom, heightFrom } from './data.js';
import { position, rankStyles, reasons, toTraits, buildLooks, explain, spares, faceMatch, bodyMatch, productFit, explainProduct, confirms, allowed, score, faceShape, FACE_SHAPES, blend, steadyStyle } from './engine.js';
import { PIECES, FRESH, IDEAS } from './pieces.js';
import { shopReady, setupShop, openShop, picks, price, photo, posted, sizeLine, linkTo, tile, money, elsewhere, el, showing, shuffle, local, isBare, heroPicks, brandNow } from './shopping.js';
import { setupAccount, changed, signIn, signOut, removeAccount, user } from './account.js';
import { setupSaved, allowTry, showSaved, buttons, onScreen, shrink, usePhoto, openTry, canTry } from './saved.js';
import { guessCountry, caps, CURRENCY } from './countries.js';
import { colourOf, typeOf } from './check.js';
import { DEPTHS, UNDERTONES, skinFrom, palette } from './colour.js';
import { DESI, desiNow, isDesi } from './desi.js';
import { GUIDE } from './styleguide.js';
import { readFace, readLive, warmUp } from './face.js';
import { bestFeatures } from './features.js';
import { HAIR_PHOTOS, hairPhoto, photoPage } from './hairphotos.js';
import { BRANDS, ELSEWHERE, brandAt } from './brands.js';
import { chooseLook, conflict, whyTogether } from './match.js';
import { seeColours } from './see.js';
import { STYLE_PHOTOS, FACES, picture, outline, KIND_ICONS } from './scenes.js';
import { hairFor, photosOf, LENGTHS, TEXTURES, MORNINGS, LOOKS_BEST } from './hair.js';

const $ = id => document.getElementById(id);
const START = {
  source: 'example', theme: 'uptown', unit: 'cm', tape: {}, place: 'c', saved: [], reads: [], skin: null, price: '', priced: false, brand: '', hair: { length: '', texture: '', time: '' },
  traits: Object.fromEntries(TRAITS.map(t => [t.id, .5])),
  prefs: { ...coverRules('mix'), shape: '', height: '', sizeTop: '', sizeBottom: '', bodies: [], hidden: [] },
};
let S, shops = false;
const phone = matchMedia('(max-width:760px)');
try { S = JSON.parse(localStorage.getItem('facet-2')); } catch {}
const cameBack = !!S?.country; // a returning visitor keeps the country she has
S = { country: guessCountry(), ...START, ...S };
// Fills any gap in an older or half-saved profile. Add-ons start off.
const fresh3 = s => {
  const full = { ...START, ...s, prefs: { ...START.prefs, ...s.prefs }, traits: { ...START.traits, ...s.traits } };
  // Profiles still on the old covered default move to the mix. Anyone who chose her own rules keeps them.
  if (!(s.v >= 4) && coverOf(full.prefs) === 'modest') Object.assign(full.prefs, coverRules('mix'));
  // The first version filled in a body and a face nobody had chosen. Clear those, and keep real answers.
  if (!(s.v >= 5)) {
    const p = full.prefs;
    if (!s.tape?.bust && p.shape === 'hourglass' && p.height === 'petite' && p.size === 'mid' && p.bodies.join() === 'bust') Object.assign(p, { shape: '', height: '', size: '', bodies: [] });
    if (full.source === 'example') full.traits = { ...START.traits };
  }
  // Sizes used to be three wide ranges. Work out the real ones from her measurements, or let her pick.
  if (!(s.v >= 6)) {
    const t = full.tape || {}, k = full.unit === 'in' ? 2.54 : 1;
    if (t.bust && t.waist && t.hip) Object.assign(full.prefs, sizesFrom({ bust: t.bust * k, waist: t.waist * k, hip: t.hip * k }));
    full.priced = !!full.price;
  }
  delete full.prefs.size; delete full.desi; delete full.budget;
  return { ...full, v: 6 };
};
S = fresh3(S);
// Everyday outfits are western. Weddings mix in Indian wear, and the Kurtis and Co-ords tabs always have it.
// Global brands do not make kurtas and sarees, so those step aside when she picks global brands.
const DESI_NAMES = IDEAS.filter(isDesi).map(p => p.name);
const hiddenNow = () => brandNow() === 'global' ? [...S.prefs.hidden, ...DESI_NAMES] : S.prefs.hidden;
const wear = () => brandNow() === 'global' ? 'western' : S.place !== 'p' ? 'western' : S.wear || (['IN', 'PK', 'BD', 'LK', 'NP'].includes(S.country) ? 'both' : 'western');
const STEP = 6, MOST = 60; // looks shown at a time, and in all
let many = STEP;
let round = S.round = (S.round || 0) + 1; // moves on with every visit and every change
const reshuffle = () => { shuffle(); dry.clear(); round = S.round = (S.round || 0) + 1; };
const dry = new Set(); // ideas the shops cannot fill right now, swapped for the next best

const style = id => STYLES.find(s => s.id === id);
const list = a => a.join(' and ');

function radios(box, name, items, value, type = 'radio') {
  const x = box.scrollLeft; // on phones these are swipe rows, so stay where she was
  box.innerHTML = items.map(([id, label]) => `<label><input type="${type}" name="${name}" id="${name}-${id}" value="${id}" ${[].concat(value).map(String).includes(String(id)) ? 'checked' : ''}>${label}</label>`).join('');
  box.scrollLeft = x;
}
function controls() {
  radios($('depth'), 'depth', NECKLINES.map((n, i) => [i, n]), S.prefs.depth);
  radios($('limits'), 'limits', LIMITS, LIMITS.map(l => l[0]).filter(l => !S.prefs.limits.includes(l)), 'checkbox');
  radios($('bodies'), 'bodies', BODIES, S.prefs.bodies, 'checkbox');
  radios($('heights'), 'heights', HEIGHTS, S.prefs.height);
  for (const id of ['sizeTop', 'sizeBottom']) { $(id).innerHTML = [['', 'Any size'], ...SIZES.map(([n, same]) => [n, `${n} (${same})`])].map(([v, n]) => `<option value="${v}">${n}</option>`).join(''); $(id).value = S.prefs[id]; }
  radios($('units'), 'units', [['cm', 'Centimetres'], ['in', 'Inches']], S.unit);
  $('nums').innerHTML = [['bust', 'Bust'], ['waist', 'Waist'], ['hip', 'Hips'], ['height', 'Height']].map(([k, n]) => `<label for="n-${k}">${n}<input id="n-${k}" data-n="${k}" type="number" inputmode="decimal" step="any" min="1" required value="${+S.tape[k] || ''}"></label>`).join('');
  radios($('covers'), 'covers', COVER, coverOf(S.prefs));
  radios($('places'), 'places', OCCASIONS, S.place);
  $('sliders').innerHTML = TRAITS.map(t => `<div class="slide"><label for="t-${t.id}">${t.name}</label><input type="range" id="t-${t.id}" data-t="${t.id}" min="0" max="100" value="${Math.round(S.traits[t.id] * 100)}"><span>${t.low}</span><span>${t.high}</span></div>`).join('');
}

const shop = p => 'https://www.google.com/search?tbm=shop&q=' + encodeURIComponent(`women's ${p.name.toLowerCase()}${['shoe', 'bag'].includes(p.kind) ? '' : (S.prefs.height === 'average' ? '' : ' ' + S.prefs.height) + (isPlus(sizeFor(p.kind, S.prefs)) ? ' plus size' : '')}`);

// We only claim a style when the shop's own words support it. Indian wear is judged on Indian styles.
let heroFor = '';
const museTile = (i, p) => $('muse').children[i]?.replaceChildren(el('a', linkTo(p), Object.assign(photo(p, 500), { loading: 'eager', fetchPriority: 'high' }), el('b', { textContent: p.title }), el('span', { textContent: `${p.shop}, ${price(p)}` })));
// Indian pieces share a style name only where the two really are the same idea. Otherwise they carry their own.
const SAME = { boho: 'folk', minimal: 'handloom', coquette: 'pastel', romantic: 'pastel', dramatic: 'glam', oldmoney: 'heritage' };
const sure = (p, idea) => isDesi(idea) ? confirms(p.facts.desi, desiNow(S)) : confirms(p.facts.said, S.theme);
const matchLine = (p, idea) => {
  if (!isDesi(idea) || SAME[S.theme] === desiNow(S)) return sure(p, idea) ? `Matches your ${style(S.theme).name} style` : '';
  const own = DESI.find(d => confirms(p.facts.desi, d.id) && p.facts.desi[d.id] === Math.max(...Object.values(p.facts.desi)));
  return own ? own.name : '';
};
// Each look leads with a different colour from her palette, unless the piece already has its own.
const shadeFor = (idea, i) => { if (!S.skin || colourOf(`${idea.name} ${idea.must || ''}`)) return null; const { best } = palette(S.skin); return best[(round + i * 3) % best.length]; };
// The three looks on screen, filled with real products as the shops answer.
let run = 0, used, shopsUsed, kinUsed = [];
// The same bag in five colours is still the same bag.
const HUES = /\b(women'?s?|ladies|girls?|for|in|with|the|and|black|white|off|ivory|cream|beige|tan|brown|grey|gray|navy|blue|green|pink|red|maroon|wine|burgundy|lilac|purple|yellow|orange|mint|gold|silver|light|dark|small|medium|large)\b/gi;
const kinOf = p => new Set(p.title.toLowerCase().split(/ [-–:|] /)[0].replace(HUES, ' ').replace(/[^a-z ]/g, ' ').split(/\s+/).filter(w => w.length > 2));
const alike = p => { const a = kinOf(p); return kinUsed.some(b => b.size && [...a].filter(w => b.has(w)).length / Math.max(1, Math.min(a.size, b.size)) > .7); };
const KINDS = { top: 'Top', dress: 'Dress', skirt: 'Skirt', trouser: 'Pants', blouse: 'Blouse', saree: 'Saree', kurti: 'Kurti', coord: 'Co-ord set', ethnic: 'Indian set' };
const kindName = p => p.kind === 'shoe' ? 'Shoes' : p.kind === 'bag' ? 'Bag' : KINDS[typeOf(p)] || 'Outfit';
// Fills looks from number `from` on. A look is only touched once, when its clothes are ready, so nothing on screen is wiped.
function fill(looks, from = 0) {
  const mine = run;
  setTimeout(async () => {
    if (mine !== run) return;
    const taken = new Set(looks.flat().map(p => p.name));
    await Promise.all(looks.slice(from).map(async (look, n) => {
      const i = n + from, star = look[1]?.detail.includes('blouse') ? 1 : 0; // with a saree, the blouse is what shows skin
      const ask = (idea, j) => picks(idea.name, i < STEP ? 4 : 10, S.theme, j ? null : shadeFor(idea, i), brandNow() === 'global' && ['shoe', 'bag'].includes(idea.kind) ? '' : undefined, used).then(l => S.prefs.bold && j === star ? l.filter(isBare) : l).catch(e => { console.error(e); return Object.assign([], { failed: true }); });
      const good = (l, idea, j) => l.failed || (l.length && (j || l.some(p => sure(p, idea))));
      const lists = await Promise.all(look.map(async (first, j) => {
        let l = await ask(first, j), best = l, idea = first;
        const tried = new Set([first.name]);
        // The shops have none, or none that is truly her style: try another idea in this place.
        for (let tries = 0; tries < 4 && !good(l, idea, j) && mine === run; tries++) {
          const next = spares({ ...S, desi: desiNow(S), prefs: { ...S.prefs, hidden: [...hiddenNow(), ...dry] } }, first).find((p, _, all) => !tried.has(p.name) && (!taken.has(p.name) || all.every(x => taken.has(x.name))));
          if (!next) break;
          if (!l.length) dry.add(idea.name);
          taken.add(next.name); tried.add(next.name); idea = next; l = await ask(next, j);
          if (l.length && (!best.length || good(l, idea, j))) { best = l; look[j] = next; }
        }
        return best;
      }));
      // Later looks can run out of new shoes or bags: try her other kinds before showing a pair twice.
      const isNew = p => !used.has(p.title) && !used.has(p.image);
      for (const j of look.keys()) if (['shoe', 'bag'].includes(look[j].kind) && lists[j].length && !lists[j].some(isNew)) {
        for (const next of spares({ ...S, desi: desiNow(S), prefs: { ...S.prefs, hidden: hiddenNow() } }, look[j])) { const l = await ask(next, j); if (l.some(isNew)) { lists[j] = l; look[j] = next; break; } }
      }
      await seeColours(lists.flatMap(l => l.filter(isNew).slice(0, 14)));
      if (mine !== run) return;
      const colours = [], real = [];
      // Each piece must suit her; chooseLook then finds the four that suit each other.
      const festive = isDesi(look[0]), alone = (p, j) => p.rank + (!j && !sure(p, look[0]) ? 5 : 0) + (j === 1 && p.kind === 'bottom' && !sure(p, look[1]) ? 2 : 0) + (alike(p) ? 5 : 0) + (shopsUsed[p.shop] || 0) * (['shoe', 'bag'].includes(p.kind) ? .6 : .25) + (used.has(p.title) ? 9 : 0) + (S.price === 'low' ? 3 * Math.log2(1 + (local(p) ?? 1e6)) : 0);
      const choose = () => chooseLook(lists.map(l => { const unseen = l.filter(isNew); return unseen.length || !['shoe', 'bag'].includes(l[0]?.kind) ? unseen : l; }), alone, festive);
      let pieces = choose();
      // Boots with a summer top, or a teal clutch with pink: when nothing of this kind sits well, try her other kinds.
      for (let j = look.length - 1; j > 0; j--) {
        const others = spares({ ...S, desi: desiNow(S), prefs: { ...S.prefs, hidden: hiddenNow() } }, look[j]).slice(0, 2);
        for (const next of others) {
          if (conflict(pieces, j, festive) <= 1.2 || mine !== run) break;
          const more = (await ask(next, j)).filter(isNew);
          await seeColours(more.slice(0, 14));
          more.forEach(p => { p.other = next; });
          const had = lists[j], before = conflict(pieces, j, festive); lists[j] = [...had, ...more];
          const again = choose();
          if (again[j] && conflict(again, j, festive) < before) pieces = again; else { lists[j] = had; pieces = choose(); }
        }
      }
      if (mine !== run) return;
      pieces = choose(); // other looks may have taken a piece meanwhile
      pieces.forEach((p, j) => { if (p?.other) look[j] = p.other; });
      look.forEach((idea, j) => {
        const p = pieces[j];
        const at = document.querySelector(`[data-shot="${i}-${j}"]`), row = document.querySelector(`[data-row="${i}-${j}"]`);
        for (const b of row.parentElement.querySelectorAll('[data-shop]')) { b.dataset.shop = idea.name; b.ariaLabel = `More like ${idea.name}`; }
        for (const b of row.parentElement.querySelectorAll('[data-hide]')) { b.dataset.hide = idea.name; b.ariaLabel = `Not me: ${idea.name}`; }
        if (!p) { at.remove(); row.querySelector('span:last-child').textContent = lists[j].failed ? 'The shops did not answer. Reload to try again.' : 'Nothing in the shops fits your choices today'; return; }
        real.push({ ...p, idea: idea.name, style: S.theme });
        used.add(p.title); used.add(p.image); kinUsed.push(kinOf(p)); showing(p); shopsUsed[p.shop] = (shopsUsed[p.shop] || 0) + 1;
        colours.push(p.facts.colour);
        at.replaceChildren(el('a', { ...linkTo(p), ariaLabel: `${p.title} at ${p.shop}` }, photo(p, j ? 300 : 700)));
        row.replaceChildren(el('span', { className: 'kind', textContent: kindName(idea) }), el('a', { ...linkTo(p), textContent: p.title }), el('span', { textContent: `Available at ${p.shop}, ${price(p)}${posted(p)}${sizeLine(p, idea.kind) ? `. ${sizeLine(p, idea.kind)}` : ''}` }));
        if (j) return;
        const why = explainProduct(p.facts, idea, look, S);
        for (const k of ['face', 'body']) { const dd = document.querySelector(`[data-${k}="${i}"]`); dd.textContent = why[k]; dd.parentElement.hidden = !why[k]; }
        // The whole look gets the label only when the top and the bottom both speak the style.
        const whole = matchLine(p, idea), half = whole && pieces[1]?.kind === 'bottom' && !isDesi(idea) && !sure(pieces[1], look[1]), line = half ? `${kindName(idea)} ${whole[0].toLowerCase() + whole.slice(1)}` : whole, label = document.querySelector(`[data-match="${i}"]`);
        label.textContent = line; label.hidden = !line;
        if (S.country !== 'IN') museTile(i, p);
      });
      const sum = real.reduce((n, p) => n + (local(p) ?? NaN), 0);
      if (sum) document.querySelector(`[data-sum="${i}"]`).textContent = `See ${real.length} ${real.length === 1 ? 'piece' : 'pieces'}, ${money(Math.round(sum), CURRENCY[S.country], { maximumFractionDigits: 0 })} in all`;
      if (real.length === look.length) { onScreen[i] = real; document.querySelector(`[data-do="${i}"]`).replaceChildren(...buttons(i)); }
      const why = whyTogether(pieces, festive), dd = document.querySelector(`[data-together="${i}"]`);
      dd.textContent = why; dd.parentElement.hidden = !why;
      const named = [...new Set(colours.filter(Boolean))], line = document.querySelector(`[data-colour="${i}"]`);
      if (colours[0] && named.length) {
        line.textContent = named.length === 1 ? colours.every(Boolean) ? `All ${named[0]}, for one long line.` : '' : `${named[0][0].toUpperCase() + named[0].slice(1)} leads, with ${named.length > 3 ? named.slice(1, -1).join(', ') + ' and ' + named.at(-1) : list(named.slice(1))} to balance it.`;
        const hers = S.skin && palette(S.skin).best.find(c => c.family === colours[0]);
        if (hers) line.textContent += ` ${hers.name} is one of your best colours: ${{ warm: 'its golden base matches your warm undertone', cool: 'its cool base matches your cool undertone', neutral: 'it is soft enough for your neutral undertone' }[S.skin.under]}.`;
        line.parentElement.hidden = !line.textContent;
      }
    }));
    if (mine !== run) return;
    // A look that does not speak her style steps aside, as long as enough of the others do.
    const cards = [...document.querySelectorAll('#cards .card')].slice(-(looks.length - from)), plainOnes = cards.filter(c => c.querySelector('.match').hidden && !/did not answer/.test(c.textContent));
    if (S.place !== 'p' && cards.length - plainOnes.length >= 3) plainOnes.forEach(c => c.remove());
  }, 250);
}

// Brands by where they are from. Pressing a brand shows only its clothes below.
let label = '';
function brandTabs() {
  $('brandBox').hidden = S.country !== 'IN';
  if (S.country !== 'IN') { label = ''; return; }
  radios($('brandset'), 'brandset', [['', 'All brands'], ['in', 'Indian'], ['global', 'Global']], S.brand);
  const rows = S.brand === 'in' ? [['Kurtas and sarees', BRANDS.ethnic, ELSEWHERE.in], ['Everyday and Gen Z', BRANDS.modern]] : S.brand === 'global' ? [['From around the world', BRANDS.global, ELSEWHERE.global]] : [];
  const along = [...$('labels').querySelectorAll('.chips')].map(x => x.scrollLeft);
  $('labels').replaceChildren(...rows.map(([name, list, links = []]) => el('div', {}, el('h3', { textContent: name }), el('div', { className: 'chips' }, ...[...list.slice(0, 2), ...links.map(l => [...l, 1]), ...list.slice(2)].map(([n, host, out]) => { if (out) return el('a', { href: host, target: '_blank', rel: 'noopener', textContent: n + ' ↗', ariaLabel: `${n}, opens in a new tab`, title: 'Opens in a new tab' }); const b = el('button', { type: 'button', textContent: n, ariaPressed: String(host === label) }); b.dataset.label = host; return b; })))));
  $('labels').querySelectorAll('.chips').forEach((x, i) => { x.scrollLeft = along[i] || 0; });
}

function kindTabs() {
  const has = [['top', { kurti: 'Short kurtis', basics: 'Tanks and tees', festive: 'Saree blouses' }[mood] || 'Tops'], ['dress', { festive: 'Suits and sarees', kurti: 'Kurta sets', coord: 'Co-ord sets' }[mood] || 'Dresses'], ['bottom', 'Pants and skirts'], ['shoe', 'Shoes'], ['bag', 'Bags']].filter(k => mood === 'mine' || FRESH.some(p => p.mood === mood && p.kind === k[0]));
  if (!has.some(k => k[0] === kind)) kind = has[0][0];
  radios($('kinds'), 'kinds', has.map(([k, n]) => [k, KIND_ICONS[k] + `<span>${n}</span>`]), kind);
  $('styleName').textContent = `${has.find(k => k[0] === kind)[1]} for me`;
}

// Everything in the chosen style, by type of clothing.
let kind = 'top', mood = 'mine', styled = 0, near = false, styleTimer, styleKey = '', againFor = '';
let waitingClothes = [];
const tileOf = ([p, idea]) => tile(p, matchLine(p, idea), ['shoe', 'bag'].includes(kind) || idea.detail.includes('saree') ? [] : [sizeLine(p, idea.kind), kind !== 'bottom' && faceMatch(p.facts.neck, S), bodyMatch(p.facts, S)]);
function moreClothes() {
  const next = waitingClothes.splice(0, 20);
  next.forEach(([p]) => showing(p));
  $('styleGrid').append(...next.map(tileOf));
  $('moreClothes').hidden = !waitingClothes.length;
}
function fillStyle() {
  if (!shops || !near) return;
  const key = lookKey() + kind + mood + label;
  if (key === styleKey) return; // nothing that matters here has changed
  styleKey = key;
  clearTimeout(styleTimer);
  const mine = ++styled;
  styleTimer = setTimeout(async () => {
    const ctx = { theme: S.theme, desi: desiNow(S), round, traits: S.traits, source: S.source, prefs: S.prefs }, name = style(S.theme).name;
    const ideas = (mood === 'mine' ? PIECES.filter(p => p.styles.includes(S.theme)) : FRESH.filter(p => p.mood === mood)).filter(p => p.kind === kind && allowed(p, { ...S.prefs, hidden: label ? S.prefs.hidden : hiddenNow() })).sort((a, b) => score(a, ctx) - score(b, ctx)).slice(0, label ? 9 : 6);
    $('styleGrid').className = 'grid old';
    $('styleNote').textContent = 'Looking through real shops.';
    $('styleAlso').replaceChildren(ideas.length ? elsewhere(ideas[0].name) : '');
    let failed = 0;
    const lists = await Promise.all(ideas.map(p => picks(p.name, 3, undefined, null, label || undefined).catch(() => { failed++; return []; })));
    if (mine !== styled) return;
    const seen = new Set(), all = [];
    for (let n = 0; n < 40; n++) lists.forEach((l, i) => { if (l[n] && !seen.has(l[n].title) && !seen.has(l[n].image)) { seen.add(l[n].title); seen.add(l[n].image); all.push([l[n], ideas[i]]); } });
    // Clothes whose own description speaks her style come first; the rest wait further down.
    const mineFirst = mood === 'mine' && !label ? [...all.filter(x => sure(...x)), ...all.filter(x => !sure(...x))] : all;
    const out = mineFirst.splice(0, 20);
    waitingClothes = mineFirst;
    // Truly her style, then best for her face and body, first.
    const place = ([p, idea]) => productFit(p.facts, S) - (mood === 'mine' && sure(p, idea) ? 1.5 : 0);
    out.sort(S.price === 'low' ? (a, b) => (local(a[0]) ?? Infinity) - (local(b[0]) ?? Infinity) : (a, b) => place(a) - place(b));
    out.forEach(([p]) => showing(p));
    $('styleGrid').replaceChildren(...out.map(tileOf));
    $('styleGrid').className = 'grid'; $('moreClothes').hidden = !waitingClothes.length;
    if (failed) styleKey = '';
    // All shops busy: wait a little and ask once more by ourselves.
    if (!out.length && failed && againFor !== key) { againFor = key; $('styleNote').textContent = 'The shops are busy. Trying again in a few seconds.'; $('styleGrid').className = 'grid old'; setTimeout(() => { if (mine === styled) fillStyle(); }, 5000); return; }
    $('styleNote').textContent = out.length ? '' : failed ? 'The shops did not answer. Try again in a moment.' : 'Nothing here follows all your rules. Try another type or loosen one rule.';
    if (!out.length && !failed && label) $('styleNote').textContent = `${brandAt(label)[0]} has nothing here that follows your rules. Try another type above, or another brand.`;
  }, 250);
}

// Everything that decides which clothes appear. Same key, same clothes: the page then leaves them alone.
const lookKey = () => JSON.stringify([shops, S.theme, S.place, wear(), round, S.country, S.price, brandNow(), S.source, S.traits, S.prefs, S.skin]);
const METAL_WHY = { warm: 'Gold. It has the same golden tone as your skin.', cool: 'Silver. It has the same cool tone as your skin.', neutral: 'Gold or silver. Your undertone sits between the two.' };
let cardKey = '', dryThen = [], drawn = 0;
const keepAll = () => { try { localStorage.setItem('facet-2', JSON.stringify(S)); } catch {} changed(); };
function render() {
  // College looks start at student prices, until she picks a budget herself.
  if (!S.priced) S.price = S.place === 'c' ? String(caps(S.country)[1]) : '';
  const t = style(S.theme), ranked = rankStyles(S.traits).sort((a, b) => S.source === 'photo' ? (b.style.id === S.faceStyle) - (a.style.id === S.faceStyle) : 0), at = position(S.traits);
  const root = document.documentElement.style;
  ['--soft', '--deep', '--pop'].forEach((v, i) => root.setProperty(v, t.site[i]));
  $('themeName').textContent = t.name;
  const why = reasons(S.traits, t), rank = ranked.findIndex(r => r.style === t);
  $('themeWhy').textContent = t.line + (S.source === 'example' ? '' : rank < 3 && why.length ? ` It suits ${list(why)}.` : rank < 3 ? ' It suits your balanced features.' : ' Not your closest face match, so we lean on necklines that flatter you.');
  const body = SHAPES.find(x => x.id === S.prefs.shape), face = S.source === 'example' ? '' : FACE_SHAPES[faceShape(S.traits)][0].toLowerCase();
  $('harmony').innerHTML = face || body ? `Matched to your ${[face && `${face} face`, body && `${body.name.toLowerCase()} shape`].filter(Boolean).join(' and ')}.${!face ? ' <a href="#face">Add a photo</a> to match your face too.' : !body ? ' <a href="#body">Pick your shape</a> to match your body too.' : ''}` : '<a href="#body">Pick your shape</a> and <a href="#face">add a photo</a>, and these will follow your face and body.';
  const tale = GUIDE[S.theme];
  if ($('story').dataset.of !== S.theme) { $('story').dataset.of = S.theme; $('story').innerHTML = `<h3>What is ${t.name}?</h3><p>${tale.what}</p><p><b>Who made it famous:</b> ${tale.who}</p>`; }
  const along = $('themes').scrollLeft, opening = !$('themes').children.length;
  $('faces').hidden = S.source !== 'example' || !!S.skin;
  $('themes').innerHTML = ranked.map(({ style: s }, i) => `<button type="button" data-theme-id="${s.id}" aria-pressed="${s.id === S.theme}" ><img src="${picture(STYLE_PHOTOS[s.id][0], 320, 400)}" alt="" style="object-position:${STYLE_PHOTOS[s.id][2]}"><span>${s.name}<small>${S.source === 'example' ? '' : i === 0 ? 'Best face match' : i < 3 ? 'Close match' : ''}</small></span></button>`).join('');
  $('themes').scrollLeft = opening ? $('themes').querySelector('[aria-pressed=true]').offsetLeft - $('themes').offsetLeft - 16 : along; // phones swipe these: open on the chosen one
  $('ruleNote').textContent = [COVER.find(c => c[0] === coverOf(S.prefs))?.[1] || 'My own mix', S.price === 'low' ? 'lowest price' : S.price ? `under ${money(+S.price, CURRENCY[S.country], { maximumFractionDigits: 0 })}` : '', { in: 'Indian brands', global: 'global brands' }[brandNow()]].filter(Boolean).join(', ');

  const key = lookKey(), fresh = key !== cardKey;
  if (fresh) { cardKey = key; dryThen = [...dry]; drawn = 0; run++; used = new Set(); shopsUsed = {}; kinUsed = []; }
  const looks = buildLooks({ theme: S.theme, desi: desiNow(S), round, place: S.place, wear: wear(), traits: S.traits, source: S.source, prefs: { ...S.prefs, hidden: [...hiddenNow(), ...dryThen] } }, many);
  radios($('wears'), 'wears', [['both', 'Both'], ['indian', 'Indian'], ['western', 'Western']], wear());
  $('wears').hidden = S.place !== 'p'; // everyday looks mix the two by themselves
  for (const id of ['price', 'price2']) { $(id).innerHTML = [['low', 'Lowest first'], ...caps(S.country).map(n => [n, `Under ${money(n, CURRENCY[S.country], { maximumFractionDigits: 0 })}`]), ['', 'No limit']].map(([v, n]) => `<option value="${v}">${n}</option>`).join(''); $(id).value = S.price; }
  const each = n => money(n, CURRENCY[S.country], { maximumFractionDigits: 0 }), [, low, mid] = caps(S.country);
  radios($('cash'), 'cash', [[low, `Student <small>under ${each(low)} each</small>`], [mid, `Mid <small>under ${each(mid)} each</small>`], ['', 'Any price']], S.price);
  const { sizeTop, sizeBottom } = S.prefs;
  $('sizeNote').textContent = sizeTop || sizeBottom ? `We leave out clothes that come in other sizes only. Yours: ${[sizeTop && `${sizeTop} for tops`, sizeBottom && `${sizeBottom} for pants and skirts`].filter(Boolean).join(' and ')}.${sizeTop && sizeBottom && sizeTop !== sizeBottom ? ` For dresses we look for ${sizeFor('dress', S.prefs)}, and the smaller part can be taken in.` : ''} Every shop cuts a little differently, so check its chart.` : 'Different on top and below? Pick both. Not sure? Use your measurements.';
  $('brandPick').hidden = S.country !== 'IN'; $('brands').value = S.brand;
  $('more').hidden = !shops || looks.length < many || many >= MOST;
  $('shapes').innerHTML = SHAPES.map(s => `<button type="button" data-shape="${s.id}" aria-pressed="${s.id === S.prefs.shape}">${outline(s.id)}<b>${s.name}</b><span>${s.line}</span></button>`).join('');
  const ctx = { traits: S.traits, source: S.source, prefs: S.prefs }, from = drawn;
  const html = looks.slice(from).map((look, n) => { const i = n + from; const why = explain(look, ctx); return `<article class="card">${shops ? `<div class="shots">${look.map((p, j) => `<div data-shot="${i}-${j}"></div>`).join('')}</div>` : ''}
    <div class="body"><p class="match" data-match="${i}"${shops ? ' hidden' : ''}>Matches your ${t.name} style</p><dl class="why"><div hidden><dt>Outfit</dt><dd data-together="${i}"></dd></div><div${shops ? ' hidden' : ''}><dt>Face</dt><dd data-face="${i}">${why.face}</dd></div><div${shops ? ' hidden' : ''}><dt>Body</dt><dd data-body="${i}">${why.body}</dd></div><div hidden><dt>Colour</dt><dd data-colour="${i}"></dd></div>${S.skin ? `<div><dt>Jewellery</dt><dd>${METAL_WHY[S.skin.under]}</dd></div>` : ''}</dl>${S.source === 'example' || !S.prefs.shape ? `<p class="small">${S.source === 'example' ? '<a href="#face">Add a photo</a>' : ''}${S.source === 'example' && !S.prefs.shape ? ' and ' : ''}${!S.prefs.shape ? `<a href="#body">${S.source === 'example' ? 'p' : 'P'}ick your shape</a>` : ''} to see why it suits you.</p>` : ''}<details class="fold pieces"${shops ? '' : ' open'}><summary><span data-sum="${i}">Pieces and prices</span></summary><ul>${look.map((p, j) => `<li>${shops ? `<div data-row="${i}-${j}"><span class="kind">${kindName(p)}</span><b>${p.name}</b><span>Finding it in shops</span></div><button type="button" class="buy" data-shop="${p.name}" aria-label="More like ${p.name}">More</button>` : `<a href="${shop(p)}" target="_blank" rel="noopener">${p.name}</a>`}<button type="button" data-hide="${p.name}" aria-label="Not me: ${p.name}">Not me</button></li>`).join('')}</ul></details><div class="do" data-do="${i}"></div></div></article>`; }).join('');
  if (fresh) $('cards').innerHTML = html || '<p>You have hidden everything that fits these rules. Bring some pieces back or loosen one rule.</p>';
  else if (html) $('cards').insertAdjacentHTML('beforeend', html);
  drawn = looks.length;
  if (shops) {
    if ($('muse').children.length !== 3) $('muse').replaceChildren(...[0, 1, 2].map(() => el('div')));
    if (S.country === 'IN' && heroFor !== 'IN') heroPicks().then(l => S.country === 'IN' && l.forEach((p, i) => { if (p) museTile(i, p); else $('muse').children[i].hidden = true; }));
    heroFor = S.country;
    if (fresh) onScreen.length = 0;
    if (fresh || looks.length > from) fill(looks, from);
  }
  $('style').hidden = !shops;
  radios($('moods'), 'moods', [['mine', 'My style'], ['trend', 'In trend'], ['basics', 'Tanks and tees'], ['kurti', 'Kurtis'], ['coord', 'Co-ords'], ['offbeat', 'Offbeat'], ['party', 'Party'], ['festive', 'Indian festive']], mood);
  kindTabs();
  brandTabs();
  fillStyle();
  $('finish').textContent = `Finish with: ${t.finish.toLowerCase()}.`;
  $('finish').hidden = S.place === 'p';
  $('restore').hidden = !S.prefs.hidden.length;
  $('restore').textContent = `Bring back ${S.prefs.hidden.length} hidden ${S.prefs.hidden.length === 1 ? 'piece' : 'pieces'}`;
  const shape = SHAPES.find(s => s.id === S.prefs.shape), tall = HEIGHTS.find(h => h[0] === S.prefs.height);
  $('tips').innerHTML = [...(shape ? [[0, shape.name, shape.tip]] : [[0, 'Nothing picked yet', 'Choose what sounds like you, or skip it. Outfits work either way.']]), ...(tall?.[2] ? [tall] : []), ...BODIES.filter(b => S.prefs.bodies.includes(b[0]))].map(b => `<li><b>${b[1]}:</b> ${b[2]}</li>`).join('');

  analysis(); hairs();
  $('faceNote').textContent = { example: 'Nothing here yet. Add a photo, or set your features yourself below.', photo: `Read from ${S.reads.length > 1 ? `${S.reads.length} photos together` : 'your photo'}. You know your face best, so change anything that looks off.`, manual: 'Set by you. Every change updates your matches.' }[S.source];
  const px = v => 13 + v * 74, py = v => 91 - v * 80;
  $('map').innerHTML = STYLES.map(s => `<b class="${s.id === S.theme ? 'on' : ''}" style="left:${px(s.x)}%;top:${py(s.y)}%">${s.name}</b>`).join('')
    + `<i style="left:50%;top:4%">Bold</i><i style="left:50%;top:97%">Delicate</i><i style="left:6%;top:47%">Soft</i><i style="left:94%;top:47%">Sharp</i><em style="left:${px(at.x)}%;top:${py(at.y)}%" role="img" aria-label="You are here"></em>`;
  $('iconNote').textContent = `The names people bring up for ${t.name} style, and what to borrow from each.`;
  if ($('iconList').dataset.of !== t.id) { $('iconList').dataset.of = t.id; $('iconList').scrollLeft = 0; $('iconList').innerHTML = ICONS[t.id].map(([name, why, borrow, from]) => `<article style="background:${t.site[1]};color:#fff"><h3>${name}</h3>${from ? `<span class="from">${from}</span>` : ''}<p>${why}</p><p><b>Borrow:</b> ${borrow}</p><a href="https://www.pinterest.com/search/pins/?q=${encodeURIComponent(name + ' ' + t.name + ' style outfits')}" target="_blank" rel="noopener" aria-label="See ${name} looks on Pinterest">See her looks</a></article>`).join(''); }
  keepAll();
}

// Hairstyles that balance her face shape.
let manyHair = 6;
function hairs() {
  const known = S.source !== 'example', shape = known ? faceShape(S.traits) : '', all = hairFor(shape, S.hair, S.theme), t = S.hair.texture;
  radios($('hlen'), 'hlen', LENGTHS, S.hair.length); radios($('htex'), 'htex', TEXTURES, t); radios($('htime'), 'htime', MORNINGS, S.hair.time || '');
  $('hairNote').textContent = known ? `For your ${FACE_SHAPES[shape][0].toLowerCase()} face. ${LOOKS_BEST[shape]}` : 'Use your camera or a photo, and we match these to your face. Until then, here are styles that suit most faces.';
  $('hairList').replaceChildren(...all.slice(0, manyHair).map(h => {
    const mine = known && (h.fit[shape] || 0), tryIt = el('button', { type: 'button', className: 'btn', textContent: 'See it on me' });
    tryIt.addEventListener('click', () => openTry([], h));
    const pics = HAIR_PHOTOS[h.id].slice(0, 2);
    return el('article', {}, el('div', { className: pics.length > 1 ? 'pics two' : 'pics' }, ...pics.map(([n, by]) => el('a', { href: photoPage(n), target: '_blank', rel: 'noopener', title: `Photo by ${by} on Pexels` }, el('img', { src: hairPhoto(n), alt: `${h.name}, photo by ${by}`, loading: 'lazy' })))), el('div', {}, el('h3', { textContent: h.name }), ...(known ? [el('p', { className: 'match', textContent: mine === 2 ? 'Best for your face' : mine ? 'Good for your face' : 'Just for fun' })] : []),
      ...(mine === 2 ? [el('p', { textContent: h.why[shape] })] : []), el('p', { textContent: `Ask for: ${h.ask}` }), el('p', { className: 'small', textContent: h.effort + (h.styles.includes(S.theme) ? `. Goes with your ${style(S.theme).name} style` : '') + '.' }),
      el('div', { className: 'do' }, ...(canTry() ? [tryIt] : []), el('a', { className: 'more', href: photosOf(h, t), target: '_blank', rel: 'noopener', textContent: 'More photos', ariaLabel: `More photos of ${h.name} on Pinterest` })),
      el('p', { className: 'by', textContent: `Photos: ${pics.map(p => p[1]).join(', ')}, Pexels` })));
  }));
  if (!all.length) $('hairList').textContent = 'Nothing here for that mix. Try another length or hair type.';
  $('moreHair').hidden = all.length <= manyHair;
}

// Her features, skin tone and palette in plain words.
function analysis() {
  const [shape, tip] = FACE_SHAPES[faceShape(S.traits)], mine = S.source !== 'example';
  const word = t => S.traits[t.id] < .4 ? t.low : S.traits[t.id] > .6 ? t.high : 'Balanced';
  $('features').hidden = !mine; $('guide').hidden = S.source === 'photo';
  const smiled = S.reads.some(r => r.smile);
  $('best').hidden = !mine;
  $('best').innerHTML = `<h3>Your best features</h3><ul>${bestFeatures(S.traits, smiled).map(f => `<li><b>${f.name}</b><span>${f.why}</span><span class="small">Show it off: ${f.tip}</span></li>`).join('')}</ul>${S.source === 'photo' && !smiled ? '<p class="small">Add a smiling photo too, and your smile joins this list.</p>' : ''}`;
  $('features').innerHTML = `<h3>${shape} face shape</h3><p>${tip}</p><dl>${TRAITS.map(t => `<div><dt>${t.name}</dt><dd>${word(t)}</dd></div>`).join('')}</dl>`;
  $('fresh').hidden = !S.reads.length;
  const k = S.skin, p = k && palette(k), name = (l, id) => l.find(x => x[0] === id)[1].toLowerCase();
  radios($('depths'), 'depths', DEPTHS.map(([id, n, hex]) => [id, `<i style="background:${hex}"></i>${n}`]), k?.depth);
  radios($('unders'), 'unders', UNDERTONES, k?.under);
  $('skinNote').textContent = !k ? 'Add a photo, or pick the closest match yourself.' : k.set ? `${name(DEPTHS, k.depth)[0].toUpperCase() + name(DEPTHS, k.depth).slice(1)}, with a ${name(UNDERTONES, k.under)} undertone. Your outfits follow this.`
    : `Our best guess is ${name(DEPTHS, k.depth)}, with a ${name(UNDERTONES, k.under)} undertone.${k.apart ? ' The light in your photos is very different, so please check it below.' : ' Light changes how skin looks in a photo, so change it if it is not you.'}`;
  const row = l => `<ul class="swatches">${l.map(c => `<li><i style="background:${c.hex}"></i>${c.name}</li>`).join('')}</ul>`;
  $('palette').innerHTML = p ? `<div><h3>Colours that glow on you</h3>${row(p.best)}</div><div><h3>Everyday neutrals</h3>${row(p.base)}</div><p>Jewellery: ${p.metal.toLowerCase()}. Love a colour that is not here? Wear it. Nothing is off limits.</p>` : '';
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
  if (name === 'covers') { Object.assign(S.prefs, coverRules(value)); controls(); $('covers-' + value).focus({ preventScroll: true }); }
  else if (name === 'depths' || name === 'unders') S.skin = { under: 'neutral', depth: 'medium', ...S.skin, [name === 'depths' ? 'depth' : 'under']: value, set: { ...S.skin?.set, [name]: true } };
  else if (name === 'depth') { S.prefs.depth = +value; radios($('covers'), 'covers', COVER, coverOf(S.prefs)); }
  else if (name === 'limits') S.prefs.limits = [...document.querySelectorAll('[name=limits]:not(:checked)')].map(x => x.value), radios($('covers'), 'covers', COVER, coverOf(S.prefs));
  else if (id === 'price' || id === 'price2') Object.assign(S, { price: value, priced: true });
  else if (['hlen', 'htex', 'htime'].includes(name)) { S.hair = { ...S.hair, [{ hlen: 'length', htex: 'texture', htime: 'time' }[name]]: value }; manyHair = 6; hairs(); $(id).focus({ preventScroll: true }); keepAll(); return; }
  else if (name === 'brandset' || id === 'brands') { S.brand = value; label = ''; if (value === 'global' && ['kurti', 'festive'].includes(mood)) mood = 'mine'; }
  else if (name === 'wears') S.wear = value;
  else if (name === 'bodies') S.prefs[name] = [...document.querySelectorAll(`[name=${name}]:checked`)].map(x => x.value);
  else if (name === 'heights') S.prefs.height = value;
  else if (id === 'sizeTop' || id === 'sizeBottom') S.prefs[id] = value;
  else if (name === 'cash') Object.assign(S, { price: value, priced: true });
  else if (name === 'units') {
    const k = value === S.unit ? 1 : value === 'cm' ? 2.54 : 1 / 2.54;
    for (const n of Object.keys(S.tape)) if (S.tape[n]) S.tape[n] = Math.round(S.tape[n] * k * 10) / 10;
    S.unit = value; controls(); $('units-' + value).focus({ preventScroll: true });
  }
  else if (name === 'places') { S.place = value; many = STEP; }
  else if (name === 'kinds') { kind = value; kindTabs(); $('kinds-' + value).focus({ preventScroll: true }); fillStyle(); return; }
  else if (name === 'moods') { mood = value; if (['kurti', 'basics'].includes(value)) kind = 'top'; if (['festive', 'party'].includes(value)) kind = 'dress'; kindTabs(); fillStyle(); return; }
  else if (id === 'photo' || id === 'photo2') return onPhotos([...e.target.files], e.target);
  else return;
  reshuffle(); render();
});
$('tape').addEventListener('input', e => { if (e.target.dataset.n) S.tape[e.target.dataset.n] = parseFloat(e.target.value) || ''; });
$('tape').addEventListener('submit', e => {
  e.preventDefault();
  const k = S.unit === 'in' ? 2.54 : 1, m = Object.fromEntries(['bust', 'waist', 'hip', 'height'].map(n => [n, S.tape[n] * k]));
  if (['bust', 'waist', 'hip'].some(n => !(m[n] >= 45 && m[n] <= 220)) || !(m.height >= 120 && m.height <= 215)) {
    $('tapeOut').textContent = 'One of those numbers looks off. Check that you picked the right unit.';
    return;
  }
  S.prefs.shape = shapeFrom(m); S.prefs.height = heightFrom(m.height); Object.assign(S.prefs, sizesFrom(m));
  controls(); render();
  const s = SHAPES.find(x => x.id === S.prefs.shape);
  $('tapeOut').textContent = `You are closest to ${s.name.toLowerCase()}, ${S.prefs.height} height. Usually ${S.prefs.sizeTop === S.prefs.sizeBottom ? `size ${S.prefs.sizeTop}` : `${S.prefs.sizeTop} on top and ${S.prefs.sizeBottom} below`}. Change anything that feels wrong. These numbers cannot tell us about a fuller bust or soft tummy, so tick those yourself if you want tips for them.`;
});
$('sliders').addEventListener('input', e => { S.traits[e.target.dataset.t] = e.target.value / 100; S.source = S.source === 'photo' ? 'photo' : 'manual'; render(); });
document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.shop) openShop(b.dataset.shop);
  else if (b.dataset.label) {
    label = label === b.dataset.label ? '' : b.dataset.label;
    // Go to what this brand makes.
    const ethnic = BRANDS.ethnic.some(x => x[1] === label);
    if (ethnic && !['kurti', 'festive', 'coord'].includes(mood)) { mood = 'kurti'; kind = 'dress'; } else if (label && !ethnic && ['kurti', 'festive'].includes(mood)) mood = 'mine';
    render(); document.querySelector(`[data-label="${b.dataset.label}"]`)?.focus({ preventScroll: true });
  }
  else if (b.id === 'more') { many += STEP; render(); }
  else if (b.id === 'moreClothes') moreClothes();
  else if (b.id === 'moreHair') { manyHair += 6; hairs(); }
  else if ('camera' in b.dataset) openCamera(b);
  else if (b.dataset.themeId) { S.theme = b.dataset.themeId; many = STEP; for (const id of ['cards', 'styleGrid', 'hairList']) $(id).scrollLeft = 0; reshuffle(); render(); document.querySelector(`[data-theme-id=${S.theme}]`).focus({ preventScroll: true }); }
  else if (b.dataset.shape) { S.prefs.shape = b.dataset.shape; reshuffle(); const x = $('shapes').scrollLeft; render(); $('shapes').scrollLeft = x; document.querySelector(`[data-shape=${S.prefs.shape}]`).focus({ preventScroll: true }); }
  else if (b.dataset.hide) { S.prefs.hidden.push(b.dataset.hide); render(); $('restore').focus({ preventScroll: true }); }
  else if (b.id === 'restore') { S.prefs.hidden = []; render(); }
});

const say = (head, text, links) => { $('resHead').textContent = head; $('status').textContent = text; $('status2').textContent = $('status3').textContent = `${head}. ${text}`; $('resLinks').hidden = !links; };
for (const type of ['pointerdown', 'focusin']) document.addEventListener(type, e => { if (e.target.closest?.('[for^=photo],[id^=photo]')) warmUp(); });
let reading = false;
// The bar she watches: getting the reader (the slow part, first time only), then the face.
const bar = n => { $('guide').hidden = n !== null || S.source === 'photo'; document.querySelectorAll('.bar').forEach(b => { b.hidden = n === null; b.firstChild.value = n || 0; }); };
// Updates her features, colours, style and hair from the latest readings.
function learn(good, asked, smiled) {
  const first = S.reads.length === good, skins = S.reads.map(r => r.rgb).filter(Boolean);
  S.traits = blend(S.reads.map(r => r.traits));
  if (skins.length) { const k = skinFrom(skins); S.skin = { ...k, ...(S.skin?.set?.depths ? { depth: S.skin.depth } : {}), ...(S.skin?.set?.unders ? { under: S.skin.under } : {}), set: S.skin?.set }; }
  S.source = 'photo';
  const best = first ? rankStyles(S.traits)[0].style : steadyStyle(S.traits, S.faceStyle);
  S.theme = S.faceStyle = best.id;
  reshuffle(); controls(); render();
  const all = rankStyles(S.traits), near = all.map(r => r.style).filter(x => x !== best).slice(0, 2), why = reasons(S.traits, best);
  say(`Your style is ${best.name}`, `${why.length ? `It suits ${list(why)}. ` : ''}${Math.abs(all.find(r => r.style === near[0]).d - all.find(r => r.style === best).d) < .05 ? `${near[0].name} is almost a tie, so enjoy both.` : `Also close: ${list(near.map(n => n.name))}.`}${good < asked ? ` ${asked - good} photo could not be read.` : ''}${S.reads.length < 2 ? ' Add one or two more photos for a steadier answer.' : ` Based on ${S.reads.length} photos together.`}${smiled && S.reads.length < 2 ? ' A relaxed face reads best.' : ''}`, true);
}
async function onPhotos(files, input) {
  files = files.slice(0, 5);
  if (!files.length || reading) return;
  reading = true;
  const here = input?.id !== 'photo'; // added beside the analysis, so stay there
  $('result').hidden = false; $('result').className = 'busy';
  let good = 0, problem, smiled = false;
  for (const [i, file] of files.entries()) {
    $('thumb').hidden = false; $('thumb').src = URL.createObjectURL(file);
    $('thumb').onerror = () => { $('thumb').hidden = true; };
    const head = files.length > 1 ? `Reading photo ${i + 1} of ${files.length}` : 'Reading your features';
    say(head, 'Got your photo. Step 1 of 2: opening the face reader.'); bar(3);
    try {
      const { raw, smiling, rgb } = await readFace(file, $('shot'), n => { if (n === 'face') { say(head, 'Step 2 of 2: reading your face and colours. A few seconds.'); bar(92); } else { say(head, `Step 1 of 2: opening the face reader, ${n}%. Only the first photo waits for this.`); bar(3 + n * .85); } });
      S.reads = [...S.reads, { traits: toTraits(raw, smiling), rgb, smile: smiling }].slice(-5);
      shrink(file).then(usePhoto).catch(() => {});
      good++; smiled = smiling;
    } catch (e) { if (!e.friendly) console.error(e); problem = e; }
  }
  bar(null);
  if (good) {
    learn(good, files.length, smiled);
    $('result').className = '';
    $('photoBtn').textContent = 'Add another photo';
    $('toLooks').hidden = false;
    if (!here) $('result').scrollIntoView({ block: 'center' });
  } else {
    $('result').className = 'failed';
    say('That photo did not work', problem.friendly ? problem.message : 'The photo reader could not start in this browser. Try Chrome or Safari, or set your features with the sliders.');
  }
  if (input) input.value = '';
  reading = false;
}
const cam = $('camera');
let stream = null, from = null;
function closeCamera() { stream?.getTracks().forEach(t => t.stop()); stream = null; $('camView').srcObject = null; if (cam.open) cam.close(); }
cam.addEventListener('close', closeCamera);
$('camClose').addEventListener('click', closeCamera);
async function openCamera(button) {
  if (reading || stream) return;
  from = button; warmUp();
  $('camBar').value = 0; $('camNote').textContent = 'Asking for your camera. Press Allow.';
  cam.showModal();
  const tell = (text, n) => { if ($('camNote').textContent !== text) $('camNote').textContent = text; $('camBar').value = n; };
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error(), { name: 'NotFoundError' });
    const live = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 960 } }, audio: false });
    if (!cam.open) return live.getTracks().forEach(t => t.stop());
    stream = live;
    const v = $('camView'); v.srcObject = live; await v.play();
    const got = await readLive(v, $('camDots'), tell, () => stream !== live);
    if (!got) return;
    S.reads = [...S.reads, { traits: toTraits(got.raw, got.smiling), rgb: got.rgb, smile: got.smiling }].slice(-5);
    const img = await createImageBitmap(got.still), c = $('shot'); c.width = img.width; c.height = img.height; c.getContext('2d').drawImage(img, 0, 0); c.hidden = false;
    $('result').hidden = false; $('result').className = ''; $('thumb').src = URL.createObjectURL(got.still); $('thumb').hidden = false;
    shrink(got.still).then(usePhoto).catch(() => {});
    learn(1, 1, got.smiling);
    $('photoBtn').textContent = 'Add another photo'; $('toLooks').hidden = false;
    closeCamera(); from.closest('section')?.scrollIntoView();
  } catch (e) {
    const why = { NotAllowedError: 'The camera is blocked. Allow it in your browser settings, or upload a photo instead.', NotFoundError: 'No camera found here. If you opened this inside Instagram or another app, open it in Chrome or Safari, or upload a photo.', NotReadableError: 'Another app is using your camera. Close it and try again.' }[e.name];
    if (!why) console.error(e);
    stream?.getTracks().forEach(t => t.stop()); stream = null;
    tell(why || (e.friendly ? e.message : 'The camera reader could not start. Upload a photo instead.'), 0);
  }
}
$('fresh').addEventListener('click', () => {
  Object.assign(S, { reads: [], skin: null, source: 'example', traits: { ...START.traits }, faceStyle: '' });
  $('shot').hidden = true; $('result').hidden = true; $('photoBtn').textContent = 'Add my photo';
  $('status2').textContent = 'Cleared. Add a photo to begin.';
  reshuffle(); controls(); render();
});

for (const type of ['dragover', 'dragleave', 'drop']) $('drop').addEventListener(type, e => {
  e.preventDefault();
  $('drop').classList.toggle('over', type === 'dragover');
  if (type === 'drop') onPhotos([...e.dataTransfer.files]);
});

if (phone.matches) document.querySelectorAll('.fold').forEach(d => { d.open = false; }); // phones start short
// One section shows at a time, like an app. The address keeps the section, so the back button works.
const TABS = ['top', 'body', 'looks', 'style', 'face', 'hair', 'saved'];
// The menu marks the section she is looking at while she scrolls.
let marked = '';
function mark() {
  const line = innerHeight * .4, end = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
  const at = end ? 'saved' : TABS.filter(id => { const r = $(id).getBoundingClientRect(); return r.height && r.top <= line; }).sort((a, b) => $(b).getBoundingClientRect().top - $(a).getBoundingClientRect().top)[0] || 'top';
  if (at === marked) return;
  marked = at;
  for (const a of document.querySelectorAll('#tabs a, nav a:not(.logo)')) a.hash === '#' + at ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
}
let ticking = false;
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; mark(); }); } }, { passive: true }); mark();
// A photo that fails on a weak connection gets two more tries.
const retry = i => {
  if (i.tagName !== 'IMG' || !i.src.startsWith('https://images.pexels.com/')) return;
  const n = +(i.dataset.tries || 0) + 1; if (n > 2) return;
  i.dataset.tries = n; setTimeout(() => { i.src = i.src.replace(/&try=\d$/, '') + '&try=' + n; }, n * 1200);
};
document.addEventListener('error', e => retry(e.target), true);
for (const i of document.images) if (i.complete && !i.naturalWidth) retry(i); // failed before this script ran
// Example colours for the opening picture and the three faces, from the same palettes everyone gets.
// Clothes load while she travels and make the page taller, so hold on to the section she asked for until she moves herself.
let goal = '', goalTimer;
const head = id => { clearTimeout(goalTimer); goal = TABS.includes(id) ? id : ''; goalTimer = setTimeout(() => { goal = ''; }, 12000); };
for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(e, () => { goal = ''; }, { passive: true, capture: true });
document.addEventListener('click', e => { const a = e.target.closest?.('a[href^="#"]'); if (a) head(a.hash.slice(1)); });
addEventListener('hashchange', () => head(location.hash.slice(1)));
head(location.hash.slice(1));
// Fetch the face reader while she looks at the photo tips, so her photo does not wait. Not on a saver or slow connection.
const net = navigator.connection;
if (!net?.saveData && !/2g|3g/.test(net?.effectiveType || '')) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); warmUp(); } }, { threshold: .5 }).observe($('guide'));
new ResizeObserver(() => { if (goal) $(goal).scrollIntoView({ behavior: 'instant' }); }).observe(document.body);
const dots = (skin, n) => palette(skin).best.slice(0, n).map(c => `<i style="background:${c.hex}"></i>`).join('');
$('heroDots').innerHTML = dots({ depth: 'medium', under: 'warm' }, 5);
$('faces').innerHTML = FACES.map(([n, by, skin]) => `<figure><img src="${picture(n, 420, 480)}" alt="" loading="lazy"><figcaption>${dots(skin, 5)}</figcaption></figure>`).join('');
$('thanksTo').textContent = `Photos on Pexels by Pegah Sharifi, ${[...FACES, ...Object.values(STYLE_PHOTOS)].map(p => p[1]).join(', ')}.`;
setupSaved(() => S, keepAll); // before anything can be pressed, even if the server is slow to answer
const hot = window.claude?.hot;
hot?.snapshot?.(() => S);
hot?.ready ? hot.ready(start) : start(hot?.data);

// Accounts and AI try-on appear once their keys are set on the server.
const config = await fetch('api/config').then(r => r.ok ? r.json() : {}).catch(() => ({}));
const swap = next => { S = fresh3({ country: guessCountry(), ...START, ...next }); controls(); showSaved(); render(); };
$('signIn').hidden = !config.accounts;
if (config.tryon) document.querySelector('.pitch > .small').textContent = 'Face matching happens on your device. Try-on sends your photo to Cloudflare\'s AI, only if you say yes.';
if (config.country && CURRENCY[config.country] && !cameBack) { S.country = config.country; $('country').value = $('country2').value = S.country; }
allowTry(!!config.tryon); cardKey = ''; // the try-on buttons may appear
showSaved(); render();
$('signIn').addEventListener('click', () => signIn());
$('me').addEventListener('click', () => { $('accName').textContent = user().name; $('accNote').textContent = ''; $('account').showModal(); });
$('accClose').addEventListener('click', () => $('account').close());
$('signOut').addEventListener('click', async () => { await signOut(); $('account').close(); });
$('removeMe').addEventListener('click', async () => {
  if (!confirm('Delete your account, your style and all saved looks? This cannot be undone.')) return;
  try { await removeAccount(); $('account').close(); } catch (e) { console.error(e); $('accNote').textContent = 'Your account could not be deleted. Try again in a moment.'; }
});
await setupAccount(config.accounts, {
  get: () => S,
  // Her account wins, except that looks saved here just before signing in are added to it.
  set: (data, justIn) => { const had = new Set((data.saved || []).map(l => l.id)); swap({ ...data, saved: [...(justIn ? S.saved.filter(l => !had.has(l.id)) : []), ...(data.saved || [])] }); },
  reset: () => swap({}),
  shown: u => { $('signIn').hidden = !!u; $('me').hidden = !u; $('me').textContent = u ? u.name.split(' ')[0] : ''; showSaved(); },
  say: text => { $('savedNote').textContent = text; phone.matches ? location.hash = 'saved' : $('saved').scrollIntoView(); },
});
