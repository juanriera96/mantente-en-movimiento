// ─── SUPABASE CLIENT (usando fetch nativo — sin npm) ─────────────────────────
const SUPABASE_URL = "https://pankocsngwzvneiqtojk.supabase.co";
const SUPABASE_KEY = "sb_publishable_yjtUb6dFAinYghBX8URNvA_sXxwB0Wu";

const headers = {
  "Content-Type": "application/json",
  "apikey": SUPABASE_KEY,
  "Authorization": `Bearer ${SUPABASE_KEY}`,
};

// ── AUTH ──────────────────────────────────────────────────────────────────────
export const supabaseAuth = {
  async signUp(email, password, name) {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
      method: "POST",
      headers,
      body: JSON.stringify({ email, password, data: { name } }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.msg || data.error_description || "Error al registrarse");
    return data;
  },

  async signIn(email, password) {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers,
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error_description || "Correo o contraseña incorrectos");
    return data;
  },

  async signOut(accessToken) {
    await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
      method: "POST",
      headers: { ...headers, "Authorization": `Bearer ${accessToken}` },
    });
  },

  async getUser(accessToken) {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { ...headers, "Authorization": `Bearer ${accessToken}` },
    });
    if (!res.ok) return null;
    return await res.json();
  },
};

// ── DATABASE ──────────────────────────────────────────────────────────────────
export const supabaseDB = {
  // Profiles
  async upsertProfile(accessToken, profile) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/profiles`, {
      method: "POST",
      headers: {
        ...headers,
        "Authorization": `Bearer ${accessToken}`,
        "Prefer": "resolution=merge-duplicates",
      },
      body: JSON.stringify(profile),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || "Error guardando perfil");
    }
    return res.status === 204 ? null : await res.json();
  },

  async getProfile(accessToken, userId) {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/profiles?user_id=eq.${userId}&select=*`,
      { headers: { ...headers, "Authorization": `Bearer ${accessToken}` } }
    );
    const data = await res.json();
    return data?.[0] || null;
  },

  // Progress logs
  async saveProgressEntry(accessToken, entry) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/progress_logs`, {
      method: "POST",
      headers: {
        ...headers,
        "Authorization": `Bearer ${accessToken}`,
        "Prefer": "return=representation",
      },
      body: JSON.stringify(entry),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || "Error guardando progreso");
    }
    return await res.json();
  },

  async getProgressEntries(accessToken, userId) {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/progress_logs?user_id=eq.${userId}&order=logged_at.asc&select=*`,
      { headers: { ...headers, "Authorization": `Bearer ${accessToken}` } }
    );
    if (!res.ok) return [];
    return await res.json();
  },

  // Orders
  async saveOrder(order) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/orders`, {
      method: "POST",
      headers: { ...headers, "Prefer": "return=representation" },
      body: JSON.stringify(order),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || "Error guardando orden");
    }
    return await res.json();
  },

  async getOrders(accessToken) {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/orders?order=created_at.desc&select=*`,
      { headers: { ...headers, "Authorization": `Bearer ${accessToken}` } }
    );
    if (!res.ok) return [];
    return await res.json();
  },
};

// ── SESSION PERSISTENCE ───────────────────────────────────────────────────────
export const session = {
  save(data) {
    try {
      localStorage.setItem("mem_session", JSON.stringify(data));
    } catch {}
  },
  load() {
    try {
      const raw = localStorage.getItem("mem_session");
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  },
  clear() {
    try { localStorage.removeItem("mem_session"); } catch {}
  },
};
