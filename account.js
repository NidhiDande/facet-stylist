// Google sign-in through Supabase, and keeping her style and saved looks the same on every device.
// Works without a library. The page only ever holds the public key; supabase.sql keeps each row private to its owner.
let cfg = null, session = null, hooks, timer, ready = false;
const KEY = 'facet-session', VERIFIER = 'facet-verifier';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
const keep = s => { session = s; try { s ? localStorage.setItem(KEY, JSON.stringify(s)) : localStorage.removeItem(KEY); } catch {} };
const b64url = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

async function call(path, { method = 'GET', body, token, headers } = {}) {
  const res = await fetch(cfg.url + path, { method, body: body && JSON.stringify(body), headers: { apikey: cfg.key, 'content-type': 'application/json', ...(token && { authorization: 'Bearer ' + token }), ...headers } });
  const text = await res.text();
  if (!res.ok) throw Object.assign(new Error(text.slice(0, 200)), { status: res.status });
  return text ? JSON.parse(text) : null;
}
const accept = d => keep({ access: d.access_token, refresh: d.refresh_token, until: Date.now() + d.expires_in * 1000, user: { id: d.user.id, name: d.user.user_metadata?.full_name || d.user.email || 'You' } });

let renewing;
// A working token, renewed when it is about to run out. Null when signed out.
export async function token() {
  if (!cfg || !session) return null;
  if (session.until - Date.now() > 60000) return session.access;
  renewing ||= call('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: session.refresh } })
    .then(accept).catch(e => { if (e.status >= 400 && e.status < 500 && e.status !== 429) { keep(null); hooks.shown(null); } else throw e; }).finally(() => { renewing = null; });
  await renewing;
  return session?.access || null;
}
// Calls one of the functions in the SQL files.
export async function rpc(name, body, signedIn) { if (!cfg) throw new Error('accounts are off'); return call('/rest/v1/rpc/' + name, { method: 'POST', body, ...(signedIn && { token: await token() }) }); }
export const user = () => session?.user || null;

export async function signIn() {
  const verifier = b64url(crypto.getRandomValues(new Uint8Array(48)));
  localStorage.setItem(VERIFIER, verifier);
  const challenge = b64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));
  location.href = `${cfg.url}/auth/v1/authorize?` + new URLSearchParams({ provider: 'google', redirect_to: location.origin + '/', code_challenge: challenge, code_challenge_method: 's256' });
}
async function push() {
  clearTimeout(timer); timer = 0;
  const t = await token();
  if (t) await call('/rest/v1/profiles?on_conflict=id', { method: 'POST', token: t, headers: { prefer: 'resolution=merge-duplicates,return=minimal' }, body: { id: session.user.id, data: hooks.get() } });
}
// Call after every change; it waits for a pause before saving.
export function changed() {
  if (!ready || !session) return;
  clearTimeout(timer);
  timer = setTimeout(() => push().catch(console.error), 1200);
}
export async function signOut() {
  if (timer) await push().catch(console.error);
  const t = await token().catch(() => null);
  if (t) await call('/auth/v1/logout?scope=local', { method: 'POST', token: t }).catch(() => {});
  ready = false; keep(null); hooks.reset(); hooks.shown(null);
}
export async function removeAccount() {
  clearTimeout(timer);
  await call('/rest/v1/rpc/delete_me', { method: 'POST', token: await token(), body: {} });
  ready = false; keep(null); hooks.reset(); hooks.shown(null);
}

// config: { url, key } from the server, or null when accounts are not set up yet.
export async function setupAccount(config, h) {
  cfg = config; hooks = h;
  if (!cfg) return;
  session = read();
  const back = new URLSearchParams(location.search), code = back.get('code'), refused = back.get('error');
  if (code || refused) history.replaceState(null, '', location.pathname);
  if (refused) h.say(refused === 'access_denied' ? 'Google sign-in was cancelled.' : 'Google sign-in did not finish. Please try again.');
  if (code) {
    const verifier = localStorage.getItem(VERIFIER);
    localStorage.removeItem(VERIFIER);
    try { accept(await call('/auth/v1/token?grant_type=pkce', { method: 'POST', body: { auth_code: code, code_verifier: verifier } })); }
    catch (e) { console.error(e); h.say('Google sign-in did not finish. Please try again.'); }
  }
  h.shown(user());
  try {
    const t = await token();
    if (!t) return;
    const [row] = await call('/rest/v1/profiles?select=data', { token: t });
    if (row?.data) h.set(row.data, !!code);
    ready = true;
    if (!row || code) await push();
  } catch (e) { console.error(e); h.say('Your saved style could not load. Reload to try again.'); }
}
