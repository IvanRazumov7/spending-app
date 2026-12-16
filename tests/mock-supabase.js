// Test double for supabase-js: in-memory auth and one table.
const store = JSON.parse(localStorage.getItem('__mockdb') || '{}');
const users = { 'ivan@test': { id: 'U1', pw: 'pw1' }, 'her@test': { id: 'U2', pw: 'pw2' } };
function save() { localStorage.setItem('__mockdb', JSON.stringify(store)); }
export function createClient() {
  return {
    auth: {
      async getSession() { const s = localStorage.getItem('__mocksess'); return { data: { session: s ? { user: { id: s } } : null } }; },
      async signInWithPassword({ email, password }) { const u = users[email]; if (!u || u.pw !== password) return { data: {}, error: { message: 'Invalid login credentials' } }; localStorage.setItem('__mocksess', u.id); return { data: { user: { id: u.id } }, error: null }; },
      async signOut() { localStorage.removeItem('__mocksess'); }
    },
    from() {
      let uid = null;
      const q = {
        select() { return q; }, eq(_c, v) { uid = v; return q; },
        async maybeSingle() { if (localStorage.getItem('__mocksess') !== uid) return { data: null, error: null }; return { data: store[uid] || null, error: null }; },
        async upsert(row) { if (localStorage.getItem('__mocksess') !== row.user_id) return { error: { message: 'rls' } }; store[row.user_id] = Object.assign(store[row.user_id] || { doc: {}, settings: {} }, row); save(); return { error: null }; }
      };
      return q;
    }
  };
}
