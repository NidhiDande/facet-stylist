// The story-sized result card, and "Help me choose" links that friends vote on.
// Neither ever carries her photo, body shape, size or measurements.
import { el, photo, linkTo } from './shopping.js';
import { onScreen } from './saved.js';
import { rpc, user, signIn } from './account.js';
const $ = id => document.getElementById(id);
const W = 1080, H = 1920, WAITING = 'facet-poll';
const site = () => location.host;
let title, colours, file, opened = 0;

const bitmap = p => fetch(photo(p, 600).src).then(r => r.ok ? r.blob() : Promise.reject(new Error('photo'))).then(createImageBitmap).catch(() => null);
function lines(g, text, width) {
  const out = ['']; 
  for (const w of text.split(' ')) { const t = (out.at(-1) + ' ' + w).trim(); g.measureText(t).width > width && out.at(-1) ? out.push(w) : out[out.length - 1] = t; }
  return out;
}
function short(g, text, width) { if (g.measureText(text).width <= width) return text; while (text && g.measureText(text + '…').width > width) text = text.slice(0, -1); return text.trim() + '…'; }
// Whole photo inside the box, never cropped.
function place(g, img, x, y, w, h) {
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x, y, w, h, 26); g.fill();
  if (!img) return;
  const k = Math.min((w - 16) / img.width, (h - 16) / img.height), a = img.width * k, b = img.height * k;
  g.drawImage(img, x + (w - a) / 2, y + (h - b) / 2, a, b);
}
async function draw(looks) {
  const c = $('cardArt'), g = c.getContext('2d'), [soft, deep, pop] = colours();
  c.width = W; c.height = H;
  const head = 'Bodoni Moda', text = 'Figtree';
  await Promise.all([document.fonts.load(`600 90px "${head}"`), document.fonts.load(`500 30px "${text}"`), document.fonts.load(`700 30px "${text}"`)]).catch(() => {});
  const images = await Promise.all(looks.map(l => Promise.all([l[0], ...l.slice(1).filter(p => ['shoe', 'bag', 'bottom'].includes(p.kind))].slice(0, 4).map(bitmap))));
  const back = g.createLinearGradient(0, 0, W, H); back.addColorStop(0, '#fff'); back.addColorStop(.45, soft); back.addColorStop(1, pop);
  g.fillStyle = back; g.fillRect(0, 0, W, H);
  g.textAlign = 'center'; g.fillStyle = deep;
  g.font = `600 46px "${head}", serif`; g.fillText('Facet', W / 2, 150);
  g.font = `600 100px "${head}", serif`;
  const big = lines(g, title(), W - 140); big.forEach((l, i) => g.fillText(l, W / 2, 290 + i * 108));
  // Three rows: the main piece large, the rest beside it, the shop named under each row.
  const top = 290 + big.length * 108 - 20, room = 1690 - top, row = room / looks.length;
  looks.forEach((l, i) => {
    const y = top + i * row, h = row - 62, main = Math.round(h * .78), side = images[i].slice(1), x = 90, gap = 18, w = W - 180 - main - gap, each = (w - gap * (side.length - 1)) / (side.length || 1);
    place(g, images[i][0], x, y, main, h);
    side.forEach((img, j) => place(g, img, x + main + gap + j * (each + gap), y, each, h));
    g.font = `500 27px "${text}", sans-serif`; g.textAlign = 'left'; g.fillStyle = '#221433';
    g.fillText(short(g, `From ${[...new Set(l.map(p => p.shop))].join(', ')}`, W - 190), x + 4, y + h + 36);
    g.textAlign = 'center';
  });
  g.fillStyle = deep; g.font = `700 40px "${text}", sans-serif`; g.fillText('What is your style? Find out free', W / 2, 1772);
  g.font = `500 36px "${text}", sans-serif`; g.fillText(site(), W / 2, 1826);
  return new Promise(ok => c.toBlob(ok, 'image/jpeg', .92));
}
const ready = () => onScreen.filter(Boolean).slice(0, 3);
async function openCard() {
  const mine = ++opened; file = null;
  $('card').showModal(); $('cardShare').hidden = $('cardSave').hidden = true; $('cardArt').hidden = true;
  $('cardNote').textContent = 'Making your card.';
  try {
    const blob = await draw(ready());
    if (mine !== opened) return;
    file = new File([blob], 'my-facet-style.jpg', { type: 'image/jpeg' });
    $('cardArt').hidden = false; $('cardArt').setAttribute('aria-label', title());
    URL.revokeObjectURL($('cardSave').href); $('cardSave').href = URL.createObjectURL(blob); $('cardSave').hidden = false;
    $('cardShare').hidden = !navigator.canShare?.({ files: [file] });
    $('cardNote').textContent = 'Story size. It shows your style and outfits only, never your photo, body shape or measurements.';
  } catch (e) { console.error(e); $('cardNote').textContent = 'The card could not be made. Check your internet and try again.'; }
}

// ---- Help me choose
const slim = looks => looks.map(l => l.map(({ title, url, image, shop, kind }) => ({ title, url: url.split('#')[0], image, shop, kind })));
const say = t => { $('askNote').textContent = t; };
async function makeLink(looks) {
  say('Making your link.'); $('ask').showModal(); $('askOut').hidden = true;
  try {
    const link = `${location.origin}/?vote=${await rpc('make_poll', { l: looks }, true)}`;
    $('askLink').value = link; $('askOut').hidden = false;
    $('askWhats').href = 'https://wa.me/?text=' + encodeURIComponent(`Help me choose! Which outfit should I wear? ${link}`);
    $('askOpen').href = link; $('askSend').hidden = !navigator.share;
    say('Friends vote without signing in. Open the link any time to see the count. It works for 7 days.');
  } catch (e) { console.error(e); say(/daily limit/.test(e.message) ? 'You have made 20 links today. Try again tomorrow.' : 'The link could not be made. Try again in a moment.'); }
}
function help() {
  const looks = slim(ready());
  if (user()) return makeLink(looks);
  localStorage.setItem(WAITING, JSON.stringify({ at: Date.now(), looks })); // picked up again after Google sends her back
  say('Sign in with Google once to make a link. Your friends will not need to.'); $('askOut').hidden = true; $('askSign').hidden = false; $('ask').showModal();
}
export function afterSignIn() {
  $('askSign').hidden = true;
  let w; try { w = JSON.parse(localStorage.getItem(WAITING)); } catch {}
  localStorage.removeItem(WAITING);
  if (w && Date.now() - w.at < 6e5) makeLink(w.looks);
}

// What a friend sees. Shop details come from another person's browser, so only known photo hosts and https links are used.
const safe = p => { try { const u = new URL(p.url); return u.protocol === 'https:' ? u : null; } catch { return null; } };
const picture = p => { try { return new URL(p.image).hostname === 'cdn.shopify.com'; } catch { return false; } };
async function showPoll(id) {
  const voted = 'facet-vote-' + id; let me = localStorage.getItem('facet-voter');
  if (!me) localStorage.setItem('facet-voter', me = crypto.randomUUID());
  document.body.classList.add('voting'); $('vote').hidden = false;
  const paint = d => {
    const sum = d.votes.reduce((a, b) => a + b, 0), chose = localStorage.getItem(voted);
    $('voteNote').textContent = chose === null ? 'Tap the one you like best.' : `${sum} ${sum === 1 ? 'vote' : 'votes'} so far. You can change yours.`;
    $('voteLooks').replaceChildren(...d.looks.map((l, i) => {
      const ps = l.filter(safe), b = el('button', { type: 'button', className: chose === String(i) ? 'btn' : 'btn ghost', textContent: chose === String(i) ? 'Your pick' : `Vote for look ${i + 1}` });
      b.addEventListener('click', async () => {
        b.disabled = true;
        try { const now = await rpc('cast_vote', { p: id, v: me, c: i }); localStorage.setItem(voted, i); if (now) paint(now); }
        catch (e) { console.error(e); b.disabled = false; $('voteNote').textContent = 'Your vote did not go through. Try again.'; }
      });
      return el('article', { className: 'card' }, el('div', { className: 'shots' }, ...ps.filter(picture).map((p, j) => el('div', {}, el('a', { ...linkTo(p), ariaLabel: `${p.title} at ${p.shop}` }, photo(p, j ? 300 : 600))))),
        el('div', { className: 'body' }, el('h3', { textContent: `Look ${i + 1}` }), ...(chose === null ? [] : [el('p', { className: 'tally', textContent: `${d.votes[i]} of ${sum} ${sum === 1 ? 'vote' : 'votes'}` }), el('progress', { max: sum || 1, value: d.votes[i], ariaLabel: `Votes for look ${i + 1}` })]),
          el('ul', {}, ...ps.map(p => el('li', {}, el('div', {}, el('a', { ...linkTo(p), textContent: p.title }), el('span', { textContent: `At ${p.shop} (${safe(p).hostname.replace(/^www\./, '')})` }))))), el('div', { className: 'do' }, b)));
    }));
  };
  try { const d = await rpc('see_poll', { p: id }); d ? paint(d) : $('voteNote').textContent = 'This link has expired. Links last 7 days.'; }
  catch (e) { console.error(e); $('voteNote').textContent = 'The looks could not load. Check your internet and reload.'; }
}

export function setupShare(getTitle, getColours) {
  title = getTitle; colours = getColours;
  $('shareCard').addEventListener('click', openCard);
  $('helpMe').addEventListener('click', help);
  $('cardClose').addEventListener('click', () => { opened++; $('card').close(); });
  $('askClose').addEventListener('click', () => $('ask').close());
  $('askSign').addEventListener('click', () => signIn());
  $('cardShare').addEventListener('click', () => navigator.share({ files: [file], text: `${title()} ${location.origin}` }).catch(() => {}));
  $('askSend').addEventListener('click', () => navigator.share({ text: 'Help me choose! Which outfit should I wear?', url: $('askLink').value }).catch(() => {}));
  $('askCopy').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('askLink').value); } catch { $('askLink').select(); document.execCommand('copy'); } $('askCopy').textContent = 'Copied'; });
}
export const canShare = () => { $('sharing').hidden = !ready().length; };
// Voting needs the tables in supabase-votes.sql. Until they exist the button stays away.
export async function setupVotes() {
  const id = new URLSearchParams(location.search).get('vote');
  if (/^[0-9a-f]{32}$/.test(id || '')) return showPoll(id);
  $('helpMe').hidden = !await rpc('see_poll', { p: 'none' }).then(() => true, () => false);
}
