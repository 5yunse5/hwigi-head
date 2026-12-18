/* HWIGI'S HEAD shared cloud storage. Public key is safe for browser use; RLS protects writes. */
const HWIGI_SUPABASE_URL = 'https://snlsicyjlsefmecvgraa.supabase.co';
const HWIGI_SUPABASE_KEY = 'sb_publishable_6GtL37KxyDQpyNEfYvFjuw_fLfDhsxE';
const hwigiSupabase = window.supabase.createClient(HWIGI_SUPABASE_URL, HWIGI_SUPABASE_KEY);
window.hwigiCloud = {
  client: hwigiSupabase,
  async read(id) {
    const { data, error } = await hwigiSupabase.from('site_content').select('content').eq('id', id).maybeSingle();
    if (error) throw error;
    return data?.content ?? null;
  },
  async write(id, content) {
    const { error } = await hwigiSupabase.from('site_content').upsert({ id, content, updated_at: new Date().toISOString() });
    if (error) throw error;
  },
  async login(email, password) {
    const { data, error } = await hwigiSupabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data.user;
  },
  async isAdmin() {
    const { data } = await hwigiSupabase.auth.getSession();
    return !!data.session;
  }
};
