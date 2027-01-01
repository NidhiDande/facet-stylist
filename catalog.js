// Server side: turns one of our ideas into a catalogue search and passes the answer on untouched.
// The browser reads the answer (shop.js). That keeps each request light enough for Cloudflare's free plan.
import { BRANDS, brandAt, isGlobal } from './brands.js';
import { SHADE_NAMES } from './colour.js';
import { isDesi } from './desi.js';
import { IDEAS } from './pieces.js';
import { SEARCH } from './signatures.js';

const ENDPOINT = 'https://catalog.shopify.com/api/ucp/mcp';
// Shopify's example profile is fine for trying things out. Host your own before launch.
const PROFILE = process.env.UCP_PROFILE_URL || 'https://shopify.dev/ucp/agent-profiles/examples/2026-08-25/valid-with-capabilities.json';

// Shops searched first in India: everyday, then Indian festive wear. Add a shop's own web address to feature it; only Shopify shops can be searched.
export const FAVOURITES = {
  // Overseas names: first the ones with an official Indian shop, then shops abroad that ship to India (also listed in shopping.js).
  IN2: ['www.uspoloassn.in', 'in.tommy.com', 'www.levi.in', 'www.veromoda.in', 'www.only.in', 'in.benetton.com', 'www.forevernew.co.in', 'www.frenchconnection.com', 'us.princesspolly.com', 'edikted.com', 'www.motelrocks.com', 'www.peppermayo.com', 'www.petalandpup.com'],
  IN: ['www.westside.com', 'www.outzidr.com', 'www.littleboxindia.com', 'thelabellife.com', 'kazo.com', 'sassafras.in', 'www.virgio.com', 'www.nicobar.com', 'offduty.in', 'www.rarerabbit.in', 'www.styleunion.in', 'www.kotty.in', 'trendarrest.com', 'www.globalrepublic.in', 'www.bonkerscorner.com', 'www.houseoffett.com', 'www.instafab.in', 'www.cottonworld.net', 'miraggiolife.com', 'zouk.co.in', 'www.lavieworld.com', 'www.tresmode.com', 'in.tommy.com', 'www.uspoloassn.in', 'www.spykar.com', 'nobero.com'],
  kurti: ['www.libas.in', 'varanga.in', 'jaipurkurti.com', 'www.fabindia.com', 'okhai.org', 'theindianethnicco.com', 'bunaai.com', 'chidiyaa.com', 'saadaa.in', 'jisora.com', 'rustorange.com', 'www.houseofmasaba.com', 'kharakapas.com', 'www.nete.in', 'www.tjori.com', 'www.needledust.com', 'fizzygoblet.com', 'zouk.co.in'],
  kurti2: ['www.westside.com', 'www.libas.in', 'www.truebrowns.com', 'juniperfashion.com', 'lavanyathelabel.com', 'www.stylum.in', 'www.pinklay.com', 'aachho.com', 'www.mulmul.com', 'ambraee.com', 'www.janasya.com', 'suta.in', 'varanga.in', 'jaipurkurti.com', 'www.inddus.in', 'www.neerus.com', 'gillori.com', 'meenabazaar.com', 'www.nalli.com'],
  coord: ['www.nolabels.in', 'okhai.org', 'bunaai.com', 'jisora.com', 'rustorange.com', 'www.truebrowns.com', 'ambraee.com', 'kharakapas.com', 'www.doodlage.in', 'www.ordinaree.in', 'www.cottonculture.co.in', 'saadaa.in', 'www.houseofmasaba.com'],
  coord2: ['www.outzidr.com', 'www.westside.com', 'www.littleboxindia.com', 'www.veromoda.in', 'www.only.in', 'sassafras.in', 'kazo.com', 'www.kotty.in', 'www.styleunion.in', 'www.virgio.com', 'thelabellife.com', 'offduty.in'],
  boho: ['okhai.org', 'www.fabindia.com', 'theindianethnicco.com', 'chidiyaa.com', 'bunaai.com', 'www.pinklay.com', 'www.tjori.com', 'rustorange.com', 'www.nicobar.com', 'suta.in', 'www.doodlage.in', 'zouk.co.in', 'jisora.com', 'www.needledust.com', 'www.westside.com', 'www.tresmode.com'],
  boho2: ['www.outzidr.com', 'www.westside.com', 'sassafras.in', 'www.globalrepublic.in', 'www.virgio.com', 'www.cottonworld.net', 'saadaa.in', 'www.bonkerscorner.com', 'www.littleboxindia.com'],
  festive: ['www.neerus.com', 'meenabazaar.com', 'www.inddus.in', 'varanga.in', 'www.nalli.com', 'www.koskii.com', 'www.mulmul.com', 'www.libas.in', 'suta.in', 'www.janasya.com', 'www.anokherang.com', 'www.shobitam.com', 'www.styleunion.in', 'www.westside.com', 'www.needledust.com', 'fizzygoblet.com'],
};

// The first three photos on the homepage: well-known brands with proper photo shoots, chosen by looking at their pictures.
const HERO = [['www.forevernew.co.in', 'lace floral midi dress women'], ['suta.in', 'saree'], ['www.westside.com', 'bombay paisley dress women']];
export const heroSearch = n => /^[012]$/.test(n) ? { query: HERO[n][1], context: { address_country: 'IN' }, filters: { available: true, condition: ['new'], ships_to: { country: 'IN' }, shops: [HERO[n][0]] }, pagination: { limit: 10 } } : null;

const fits = ['', 'petite', 'tall', 'plus size'];
// Small Indian labels that really make sleeveless, strappy, halter and backless pieces.
FAVOURITES.bare = ['evara.me', 'kuddi.net', 'thesayuri.com', 'www.sivasamgi.com', 'shophervibe.in', 'newinsub.com', 'poshakchikanstudio.com', 'kaftanize.com', 'nypakurti.com', 'thatgal.in', 'nishorama.in', 'houseofjamoti.com', 'anayna.com', 'www.cottonculture.co.in', 'thepinktribee.com', 'www.tjori.com', 'surtisilk.com', 'okhai.org', 'saadaa.in', 'suta.in'];
FAVOURITES.blouse = ['getbinks.com', 'figuresdesigner.com', 'www.trendzmy.com', 'www.adviblouses.com', 'desicallyethnic.com', 'oyela.in', 'godhulionlinestore.com', 'www.koskii.com', 'suta.in', 'www.mulmul.com', 'www.shobitam.com', 'dressfolk.com'];
// Low prices: most things here start between 200 and 700 rupees. Zudio and Max are not in the catalogue.
FAVOURITES.low = ['styleunion.in', 'kotty.in', 'www.westside.com', 'trendarrest.com', 'www.stylestone.in', 'www.instafabplus.com', 'www.globalrepublic.in', 'sassafras.in', 'nobero.com', 'littleboxindia.com', 'janasya.com', 'www.libas.in'];
const groupOf = piece => piece.detail.includes('blouse') ? 'blouse' : isDesi(piece) && piece.tags.includes('sleeveless') ? 'bare' : FAVOURITES[piece.mood] ? piece.mood : piece.signature === 'boho' ? 'boho' : 'IN';
// part 1: favourite shops (or every shop outside India). 2: a second group, so big names do not crowd out the rest. 3: every shop in the country.
// max is in US cents, whatever the country: that is how the catalogue reads it.
export function searchFor({ piece: id, country = '', fit = '', cursor = '', style = '', colour = '', max = '', part = '1', brand = '' }) {
  const piece = IDEAS.find(p => p.name === id);
  if (!piece || !/^\d{0,7}$/.test(max) || !/^[123]$/.test(part) || (brand && brand !== 'in' && brand !== 'global' && !brandAt(brand)) || (colour && !SHADE_NAMES.has(colour)) || (style && !Object.hasOwn(SEARCH, style)) || !/^[A-Z]{2}$/.test(country) || !fits.includes(fit) || !/^[\w=+/.-]{0,2000}$/.test(cursor)) return null;
  const flavour = [colour.toLowerCase(), piece.signature || piece.mood ? '' : SEARCH[style] || ''].join(' ').trim();
  const name = piece.name, length = piece.kind !== 'dress' ? '' : piece.detail.includes('knee') ? ' knee length' : piece.detail.includes('mini') ? ' mini' : /midi|column/.test(piece.detail.join()) ? ' midi' : '';
  const catalog = {
    query: ['festive', 'kurti', 'coord'].includes(piece.mood) ? `${flavour} ${name.toLowerCase()} women`.trim() : `women's ${fit} ${flavour} ${name.toLowerCase()}${/dress|gown|midi/i.test(name) && !name.toLowerCase().includes(length.trim() || ' ') ? length : ''}${piece.kind === 'dress' && !/dress|gown/i.test(name) ? ' dress' : ''}${/sleeve/i.test(name) ? '' : { elbow: ' with elbow sleeves', long: ' with long sleeves', short: ' with short sleeves' }[piece.sleeve] || ''}`.replace(/\s+/g, ' '),
    context: { address_country: country },
    filters: { ...(max ? { price: { max: +max } } : {}), available: true, condition: ['new'], ships_to: { country }, attributes: [{ name: 'Target gender', values: ['Female'] }] },
    pagination: { limit: 10 }, // the most a page can hold without an account
  };
  // One brand, or only global ones: that list is the whole search. The brand lists are for India.
  if (country === 'IN' && brand && brand !== 'in') {
    if (part !== '1') return null;
    catalog.filters.shops = brand === 'global' ? BRANDS.global.map(b => b[1]) : [brand];
    if (cursor) catalog.pagination.cursor = cursor;
    return catalog;
  }
  const group = groupOf(piece), cheap = country === 'IN' && max && part === '2' && !['shoe', 'bag'].includes(piece.kind);
  let shops = cheap ? FAVOURITES.low : country === 'IN' ? FAVOURITES[group + (part === '2' ? '2' : '')] || (part === '2' && piece.mood !== 'festive' ? FAVOURITES[piece.mood + '2'] : null) : null;
  if (shops && brand === 'in') shops = shops.every(isGlobal) ? FAVOURITES.low : shops.filter(h => !isGlobal(h));
  if (part === '2' && !shops) return null;
  if (part === '3') catalog.filters.ships_from = [{ country }];
  else if (shops) catalog.filters.shops = shops;
  if (cursor) catalog.pagination.cursor = cursor;
  return catalog;
}
// Tries again when the catalogue drops a request or asks us to slow down.
const askBody = catalog => JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'search_catalog', arguments: { meta: { 'ucp-agent': { profile: PROFILE } }, catalog } } });
// When many people share our server's address the catalogue can turn us away. Her own browser can then ask it directly.
export const direct = catalog => ({ url: ENDPOINT, body: askBody(catalog) });
export async function askCatalog(catalog, tries = 2) {
  const res = await fetch(ENDPOINT, {
    method: 'POST', signal: AbortSignal.timeout(10000),
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
    body: askBody(catalog),
  }).catch(e => { if (tries < 2) throw e; return null; });
  if (res?.ok) return res;
  if (tries < 2 || (res && res.status < 500 && res.status !== 429)) throw new Error(`Catalogue answered ${res?.status}`);
  await new Promise(ok => setTimeout(ok, 500));
  return askCatalog(catalog, tries - 1);
}
