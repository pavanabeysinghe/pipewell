// Optional sign-in, shared with Scan Cleaner: one account at pavan.website keeps Pipewell settings
// (stops, levels and memories for each organ, MIDI setup, last organ, theme) on all of a person's
// devices. The copy in this browser is always the master: sync only copies it to the account and back,
// so with accounts off, signed out or the server down, Pipewell works exactly as before.
// Sign-in itself happens on pavan.website; both sites share its cookie (same site, pavan.website).

const ORIGIN = process.env.NEXT_PUBLIC_ACCOUNT_ORIGIN || 'https://pavan.website';
const API = ORIGIN + '/api/account/';
const SITE = 'pw';
const KEYS = /^pw\.(organ\.[\w-]{1,60}|midi-mappings|midiout|last|theme)$/;
const CFG = 'acct.cfg', STATE = 'acct.sync', BACKUP = 'acct.backup', WAS = 'acct.was';

// Google Analytics events for sign-in, the same as Scan Cleaner's. Never a name, email or account id.
export function track(name, params) {
  try { if (typeof window.gtag === 'function') window.gtag('event', name, { site: 'pipewell', ...(params || {}) }); } catch {}
}
export function signedInProperty(yes) {
  try { if (typeof window.gtag === 'function') window.gtag('set', 'user_properties', { signed_in: yes ? 'yes' : 'no' }); } catch {}
}
// The first page seen after signing in on this browser counts as a login.
export function noteLogin() { if (!ls.get(WAS)) { ls.set(WAS, '1'); track('login', { method: 'Google' }); } }

const ls = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } },
  del: (k) => { try { localStorage.removeItem(k); } catch {} },
  json: (k) => { try { return JSON.parse(localStorage.getItem(k)) || null; } catch { return null; } }
};

export const signedIn = () => typeof document !== 'undefined' && /(^|;\s*)pw_acct=1/.test(document.cookie);
export const accountUrl = () => ORIGIN + '/account?return=' + encodeURIComponent(location.href);

// Is sign-in offered at all? Asked at most every six hours; the server setting decides.
export async function config() {
  const c = ls.json(CFG);
  if (c && Date.now() - c.t < 6 * 3600e3) return c.on;
  try {
    const r = await fetch(API + 'config', { credentials: 'include' });
    const on = r.ok ? !!(await r.json()).on : false;
    ls.set(CFG, JSON.stringify({ on, t: Date.now() }));
    return on;
  } catch {
    // Unreachable: answer from the last known setting and ask again in ten minutes, not on every page.
    const on = c ? c.on : false;
    // Written a second later, so a request cut off by leaving the page doesn't count as the server being down.
    setTimeout(() => ls.set(CFG, JSON.stringify({ on, t: Date.now() - 6 * 3600e3 + 600e3 })), 1000);
    return on;
  }
}

function local() {
  const out = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (KEYS.test(k)) out[k] = localStorage.getItem(k);
    }
  } catch {}
  return out;
}
const same = (a, b) => { const ka = Object.keys(a); return ka.length === Object.keys(b).length && ka.every((k) => a[k] === b[k]); };

async function post(body, keepalive) {
  const text = JSON.stringify({ site: SITE, ...body });
  // Browsers refuse keepalive requests over 64 KB; a bigger one goes as a normal request.
  const r = await fetch(API + 'sync', {
    method: 'POST', credentials: 'include', keepalive: !!keepalive && text.length < 60000,
    headers: { 'content-type': 'application/json' }, body: text
  });
  if (r.status === 401) { ls.del(STATE); throw new Error('signed-out'); }
  if (r.status === 409) { ls.del(STATE); throw new Error('other-user'); }
  if (r.status === 404) { ls.set(CFG, JSON.stringify({ on: false, t: Date.now() })); throw new Error('off'); }
  if (!r.ok) throw new Error('http ' + r.status);
  return r.json();
}

function apply(changes, snap, mine) {
  const changed = [];
  for (const c of changes) {
    // A key changed here since the last sync keeps this device's value; it goes up next time.
    if (mine && mine[c.k] !== undefined && mine[c.k] !== snap[c.k]) continue;
    if (c.v === null) { ls.del(c.k); delete snap[c.k]; changed.push(c.k); }
    else if (ls.set(c.k, c.v)) { snap[c.k] = c.v; changed.push(c.k); }
  }
  return changed;
}
function save(d, snap) { ls.set(STATE, JSON.stringify({ since: d.now, snap, user: d.user })); return d.user; }

let busy = null;
// Returns {user, changed: [keys written into this browser]} or null. choose() is asked once, the first
// time an account meets a device that already has its own settings; it resolves true to use the
// account's settings.
export function sync({ keepalive = false, choose } = {}) {
  if (!signedIn()) return Promise.resolve(null);
  if (busy) return busy;
  const run = (async () => {
    const st = ls.json(STATE), mine = local();
    if (!st || !st.snap) {
      const d = await post({ since: 0, changes: [] });
      const theirs = {};
      for (const c of d.changes) if (c.v !== null) theirs[c.k] = c.v;
      const keep = async () => {
        const ch = Object.keys(mine).map((k) => ({ k, v: mine[k] }));
        for (const k of Object.keys(theirs)) if (!(k in mine)) ch.push({ k, v: null });
        const e = await post({ since: d.now, changes: ch });
        return { user: save(e, { ...mine }), changed: [] };
      };
      const take = () => {
        ls.set(BACKUP, JSON.stringify({ t: Date.now(), values: mine }));
        // The browser takes the account's settings as they are: its own extra keys go (they are in the backup).
        const gone = Object.keys(mine).filter((k) => !(k in theirs));
        for (const k of gone) ls.del(k);
        const snap = {};
        const changed = apply(d.changes, snap, null).concat(gone);
        return { user: save(d, snap), changed };
      };
      track('sync_first', { local_keys: Object.keys(mine).length, account_keys: Object.keys(theirs).length });
      if (!Object.keys(theirs).length) return keep();
      if (!Object.keys(mine).length || same(mine, theirs)) return take();
      // Never ask in a background tab; Esc leaves the choice for the next visit.
      if (!choose || document.hidden) return { user: d.user, changed: [] };
      const useSynced = await choose();
      track('sync_choice', { choice: useSynced === null ? 'later' : useSynced ? 'use_synced' : 'keep_device' });
      if (useSynced === null) return { user: d.user, changed: [] };
      return useSynced ? take() : keep();
    }
    const snap = st.snap, ch = [];
    for (const k of Object.keys(mine)) if (mine[k] !== snap[k]) ch.push({ k, v: mine[k] });
    for (const k of Object.keys(snap)) if (!(k in mine)) ch.push({ k, v: null });
    const d = await post({ since: st.since || 0, user: st.user && st.user.id, changes: ch }, keepalive);
    for (const c of ch) { if (c.v === null) delete snap[c.k]; else snap[c.k] = c.v; }
    const changed = apply(d.changes, snap, mine);
    if (ch.length || d.changes.length) track('sync', { result: 'ok', sent_keys: ch.length, received_keys: d.changes.length });
    return { user: save(d, snap), changed };
  })();
  // Another account signed in since this browser last synced: start again as a first sync.
  busy = run.catch((e) => {
    const why = String((e && e.message) || 'error');
    if (why === 'other-user') return 'again';
    if (why !== 'signed-out' && why !== 'off') track('sync', { result: 'error', reason: why.slice(0, 40) });
    return null;
  })
    .finally(() => { busy = null; })
    .then((r) => (r === 'again' ? sync({ keepalive, choose }) : r));
  return busy;
}

// Signed out (on either site): drop the last person's sync state so the next account starts fresh.
export function forget() { ls.del(STATE); ls.del(WAS); }

export const savedUser = () => (ls.json(STATE) || {}).user || null;
export function pending() { const s = ls.json(STATE); return !!(s && s.snap && !same(local(), s.snap)); }

// The settings this browser had before it first took the account's settings.
export const hasBackup = () => !!ls.json(BACKUP);
export function restore() {
  const b = ls.json(BACKUP);
  if (!b || !b.values) return false;
  for (const k of Object.keys(local())) ls.del(k);
  for (const [k, v] of Object.entries(b.values)) if (KEYS.test(k)) ls.set(k, v);
  ls.del(BACKUP);
  return true;
}
