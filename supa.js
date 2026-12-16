/* Sign-in and storage for the web version. The ledger code talks to this through the same small interface it used in the artifact (doc / get / set / onSnapshot). */
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm';

const sb = createClient(window.LEDGER_CONFIG.url, window.LEDGER_CONFIG.key, { auth: { persistSession: true, autoRefreshToken: true } });
const COLS = { ledger: 'doc', settings: 'settings' };

function makeDb(uid) {
  const listeners = { ledger: [], settings: [] };
  async function fetchRow() {
    const { data, error } = await sb.from('ledgers').select('doc, settings').eq('user_id', uid).maybeSingle();
    if (error) throw error;
    return data;
  }
  function snapOf(row, col) {
    const v = row && row[col];
    const has = !!(v && typeof v === 'object' && Object.keys(v).length);
    return { exists: has, data: () => v, metadata: { fromCache: false } };
  }
  async function refresh() {
    try {
      const row = await fetchRow();
      for (const name of Object.keys(listeners)) listeners[name].forEach(l => l.ok(snapOf(row, COLS[name])));
    } catch (e) {
      for (const name of Object.keys(listeners)) listeners[name].forEach(l => l.err && l.err(e));
    }
  }
  // Pick up changes made on another device when the app comes back to the screen.
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refresh(); });
  return {
    doc(path) {
      const name = String(path).split('/')[1];
      const col = COLS[name];
      return {
        async get() {
          if (!col) return { exists: false, data: () => null };
          return snapOf(await fetchRow(), col);
        },
        async set(data) {
          if (!col) return;
          const { error } = await sb.from('ledgers').upsert({ user_id: uid, [col]: data, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
          if (error) throw error;
        },
        onSnapshot(ok, err) {
          if (!col) return () => {};
          listeners[name].push({ ok, err });
          fetchRow().then(row => ok(snapOf(row, col)), e => { if (err) err(e); showDbError(e); });
          return () => {};
        }
      };
    }
  };
}

const $ = s => document.querySelector(s);
// Shows the database's own reason next to the status, so a setup problem can be read off the screen.
function showDbError(e) {
  const el = document.getElementById('status'); if (!el) return;
  setTimeout(() => { el.textContent = 'Not reached: ' + ((e && (e.message || e.code)) || 'unknown error'); el.className = 'status warn'; }, 50);
}
function showLogin(msg) {
  $('#app').hidden = true; $('#addBtn').hidden = true; $('#login').hidden = false;
  $('#loginErr').textContent = msg || '';
}
function start(user) {
  $('#login').hidden = true; $('#app').hidden = false; $('#addBtn').hidden = false;
  window.__uid = user.id;
  const db = makeDb(user.id);
  window.claude = { use: async () => db };
  window.__signOut = async () => {
    try { localStorage.removeItem('spending-ledger-v1:' + user.id); } catch (e) {}
    await sb.auth.signOut(); location.reload();
  };
  window.startLedger();
}

$('#loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = $('#loginBtn'); btn.disabled = true; $('#loginErr').textContent = '';
  const { data, error } = await sb.auth.signInWithPassword({ email: $('#loginEmail').value.trim(), password: $('#loginPass').value });
  btn.disabled = false;
  if (error) { $('#loginErr').textContent = error.message === 'Invalid login credentials' ? 'Email or password is not right.' : error.message; return; }
  start(data.user);
});

const { data: { session } } = await sb.auth.getSession();
if (session && session.user) start(session.user); else showLogin();
