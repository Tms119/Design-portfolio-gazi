import { Context, Hono } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import { CASE_STUDIES, TESTIMONIALS } from '../src/data/portfolio';

export interface Env {
  DB: D1Database;
  ADMIN_PASSWORD?: string;
  SESSION_SECRET?: string;
}

const DEFAULT_SETTINGS: Record<string, string> = {
  designerName: 'GAZI AL SAHAB',
  roleTitle: 'A VISUAL DESIGNER',
  experienceYears: '2+ Years Experience',
  designsShipped: '1,000+ Designs Shipped',
  creatorTier: 'Top 1% LinkedIn Creators',
  email: 'hello@gazialsahab.design',
  linkedinUrl: 'https://linkedin.com',
  behanceUrl: 'https://behance.net',
  dribbbleUrl: 'https://dribbble.com',
};

const SESSION_COOKIE = 'gazi_admin_session';

const app = new Hono<{ Bindings: Env }>();

// Constant-time SHA-256 comparison via Web Crypto API (no direct secret string comparison)
async function timingSafeEqualText(a: string, b: string): Promise<boolean> {
  const enc = new TextEncoder();
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(a)),
    crypto.subtle.digest('SHA-256', enc.encode(b)),
  ]);
  const bytesA = new Uint8Array(hashA);
  const bytesB = new Uint8Array(hashB);
  let diff = 0;
  for (let i = 0; i < bytesA.length; i++) {
    diff |= bytesA[i] ^ bytesB[i];
  }
  return diff === 0;
}

async function signSessionToken(secret: string, expiresAt: number): Promise<string> {
  const payload = `admin.${expiresAt}`;
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  const sigHex = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `${payload}.${sigHex}`;
}

async function verifySessionToken(secret: string, token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'admin') return false;
  const exp = Number(parts[1]);
  if (!Number.isFinite(exp) || Date.now() > exp) return false;
  const expected = await signSessionToken(secret, exp);
  return timingSafeEqualText(token, expected);
}

async function ensureSchemaAndSeed(db: D1Database): Promise<void> {
  await db.batch([
    db.prepare(`
      CREATE TABLE IF NOT EXISTS projects (
        id TEXT PRIMARY KEY,
        category TEXT NOT NULL,
        title TEXT NOT NULL,
        summary TEXT NOT NULL,
        metric TEXT NOT NULL,
        tools_json TEXT NOT NULL DEFAULT '["Figma","Photoshop"]',
        deliverables_json TEXT NOT NULL DEFAULT '[]',
        challenge TEXT NOT NULL DEFAULT '',
        approach TEXT NOT NULL DEFAULT '',
        accent_style TEXT NOT NULL DEFAULT 'single',
        featured INTEGER NOT NULL DEFAULT 0,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS testimonials (
        id TEXT PRIMARY KEY,
        fake_quote TEXT NOT NULL,
        real_quote TEXT NOT NULL,
        author TEXT NOT NULL,
        role TEXT NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS inquiries (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        service TEXT NOT NULL,
        volume TEXT NOT NULL,
        linkedin TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'new',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS site_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      )
    `),
  ]);

  const projectCount = await db
    .prepare('SELECT COUNT(*) as count FROM projects')
    .first<{ count: number }>();

  if (!projectCount || projectCount.count === 0) {
    const stmts = CASE_STUDIES.map((study, idx) =>
      db
        .prepare(
          `INSERT OR IGNORE INTO projects
           (id, category, title, summary, metric, tools_json, deliverables_json, challenge, approach, accent_style, featured, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          study.id,
          study.category,
          study.title,
          study.summary,
          study.metric,
          JSON.stringify(study.tools),
          JSON.stringify(study.deliverables),
          study.challenge,
          study.approach,
          study.accentStyle,
          study.featured ? 1 : 0,
          idx
        )
    );
    await db.batch(stmts);
  }

  const testimonialCount = await db
    .prepare('SELECT COUNT(*) as count FROM testimonials')
    .first<{ count: number }>();

  if (!testimonialCount || testimonialCount.count === 0) {
    const stmts = TESTIMONIALS.map((t, idx) =>
      db
        .prepare(
          `INSERT OR IGNORE INTO testimonials
           (id, fake_quote, real_quote, author, role, sort_order)
           VALUES (?, ?, ?, ?, ?, ?)`
        )
        .bind(t.id, t.fakeQuote, t.realQuote, t.author, t.role, idx)
    );
    await db.batch(stmts);
  }

  const settingsCount = await db
    .prepare('SELECT COUNT(*) as count FROM site_settings')
    .first<{ count: number }>();

  if (!settingsCount || settingsCount.count === 0) {
    const stmts = Object.entries(DEFAULT_SETTINGS).map(([key, value]) =>
      db.prepare('INSERT OR IGNORE INTO site_settings (key, value) VALUES (?, ?)').bind(key, value)
    );
    await db.batch(stmts);
  }
}

function getSessionSecret(env: Env): string {
  return env.SESSION_SECRET || env.ADMIN_PASSWORD || 'local-dev-session-secret';
}

async function requireAdmin(c: Context<{ Bindings: Env }>): Promise<boolean> {
  const token = getCookie(c, SESSION_COOKIE);
  return verifySessionToken(getSessionSecret(c.env), token);
}

// Health check
app.get('/api/health', (c) => {
  return c.json({ ok: true, service: 'gazi-portfolio-api', timestamp: new Date().toISOString() });
});

// Public portfolio payload (projects + testimonials + site settings)
app.get('/api/portfolio', async (c) => {
  try {
    await ensureSchemaAndSeed(c.env.DB);

    const [projectsRes, testimonialsRes, settingsRes] = await Promise.all([
      c.env.DB.prepare('SELECT * FROM projects ORDER BY featured DESC, sort_order ASC, created_at DESC').all(),
      c.env.DB.prepare('SELECT * FROM testimonials ORDER BY sort_order ASC, created_at DESC').all(),
      c.env.DB.prepare('SELECT key, value FROM site_settings').all<{ key: string; value: string }>(),
    ]);

    const projects = (projectsRes.results || []).map((row: Record<string, unknown>) => ({
      id: String(row.id),
      category: String(row.category),
      title: String(row.title),
      summary: String(row.summary),
      metric: String(row.metric),
      tools: JSON.parse(String(row.tools_json || '["Figma","Photoshop"]')),
      deliverables: JSON.parse(String(row.deliverables_json || '[]')),
      challenge: String(row.challenge || ''),
      approach: String(row.approach || ''),
      accentStyle: String(row.accent_style || 'single'),
      featured: Boolean(row.featured),
    }));

    const testimonials = (testimonialsRes.results || []).map((row: Record<string, unknown>) => ({
      id: String(row.id),
      fakeQuote: String(row.fake_quote),
      realQuote: String(row.real_quote),
      author: String(row.author),
      role: String(row.role),
    }));

    const settings: Record<string, string> = { ...DEFAULT_SETTINGS };
    for (const row of settingsRes.results || []) {
      settings[row.key] = row.value;
    }

    return c.json({ projects, testimonials, settings });
  } catch (err) {
    console.error(JSON.stringify({ level: 'error', route: '/api/portfolio', error: String(err) }));
    return c.json({ error: 'Failed to load portfolio data' }, 500);
  }
});

// Public contact inquiry submission
app.post('/api/inquiries', async (c) => {
  try {
    await ensureSchemaAndSeed(c.env.DB);
    const body = await c.req.json<{
      name?: string;
      email?: string;
      service?: string;
      volume?: string;
      linkedin?: string;
    }>();

    const name = (body.name || '').trim();
    const email = (body.email || '').trim();
    const service = (body.service || 'Carousel Retainer').trim();
    const volume = (body.volume || 'One-off project').trim();
    const linkedin = (body.linkedin || '').trim();

    if (!name || !email || !email.includes('@')) {
      return c.json({ error: 'Valid name and email are required.' }, 400);
    }

    const id = crypto.randomUUID();
    await c.env.DB.prepare(
      `INSERT INTO inquiries (id, name, email, service, volume, linkedin, status)
       VALUES (?, ?, ?, ?, ?, ?, 'new')`
    )
      .bind(id, name, email, service, volume, linkedin)
      .run();

    console.log(JSON.stringify({ level: 'info', event: 'inquiry_created', id, service }));
    return c.json({ ok: true, id }, 201);
  } catch (err) {
    console.error(JSON.stringify({ level: 'error', route: '/api/inquiries', error: String(err) }));
    return c.json({ error: 'Failed to save inquiry' }, 500);
  }
});

// Admin Auth Endpoints
app.get('/api/admin/session', async (c) => {
  const authenticated = await requireAdmin(c);
  return c.json({ authenticated });
});

app.post('/api/admin/login', async (c) => {
  const body = await c.req.json<{ password?: string }>();
  const expectedPassword = c.env.ADMIN_PASSWORD;

  if (!expectedPassword) {
    return c.json(
      { error: 'ADMIN_PASSWORD is not configured on the Worker environment.' },
      500
    );
  }

  const valid = await timingSafeEqualText(body.password || '', expectedPassword);
  if (!valid) {
    return c.json({ error: 'Invalid admin password.' }, 401);
  }

  const expiresAt = Date.now() + 1000 * 60 * 60 * 24 * 7; // 7 days
  const token = await signSessionToken(getSessionSecret(c.env), expiresAt);
  const isHttps = new URL(c.req.url).protocol === 'https:';

  setCookie(c, SESSION_COOKIE, token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: 'Lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });

  console.log(JSON.stringify({ level: 'info', event: 'admin_login_success' }));
  return c.json({ ok: true });
});

app.post('/api/admin/logout', (c) => {
  deleteCookie(c, SESSION_COOKIE, { path: '/' });
  return c.json({ ok: true });
});

// Admin Inquiries Management
app.get('/api/admin/inquiries', async (c) => {
  if (!(await requireAdmin(c))) return c.json({ error: 'Unauthorized' }, 401);
  await ensureSchemaAndSeed(c.env.DB);
  const res = await c.env.DB.prepare(
    'SELECT * FROM inquiries ORDER BY created_at DESC'
  ).all();
  return c.json({ inquiries: res.results || [] });
});

app.patch('/api/admin/inquiries/:id', async (c) => {
  if (!(await requireAdmin(c))) return c.json({ error: 'Unauthorized' }, 401);
  const id = c.req.param('id');
  const body = await c.req.json<{ status?: string }>();
  const allowed = new Set(['new', 'replied', 'booked', 'archived']);
  if (!body.status || !allowed.has(body.status)) {
    return c.json({ error: 'Invalid status' }, 400);
  }
  await c.env.DB.prepare('UPDATE inquiries SET status = ? WHERE id = ?')
    .bind(body.status, id)
    .run();
  return c.json({ ok: true });
});

app.delete('/api/admin/inquiries/:id', async (c) => {
  if (!(await requireAdmin(c))) return c.json({ error: 'Unauthorized' }, 401);
  const id = c.req.param('id');
  await c.env.DB.prepare('DELETE FROM inquiries WHERE id = ?').bind(id).run();
  return c.json({ ok: true });
});

// Admin Projects CRUD
app.post('/api/admin/projects', async (c) => {
  if (!(await requireAdmin(c))) return c.json({ error: 'Unauthorized' }, 401);
  await ensureSchemaAndSeed(c.env.DB);
  const body = await c.req.json<{
    category: string;
    title: string;
    summary: string;
    metric: string;
    tools?: string[];
    deliverables?: string[];
    challenge?: string;
    approach?: string;
    accentStyle?: string;
    featured?: boolean;
  }>();

  if (!body.title?.trim() || !body.category?.trim()) {
    return c.json({ error: 'Title and category are required.' }, 400);
  }

  const id = crypto.randomUUID();
  if (body.featured) {
    await c.env.DB.prepare('UPDATE projects SET featured = 0').run();
  }

  await c.env.DB.prepare(
    `INSERT INTO projects
     (id, category, title, summary, metric, tools_json, deliverables_json, challenge, approach, accent_style, featured, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`
  )
    .bind(
      id,
      body.category.trim(),
      body.title.trim(),
      (body.summary || '').trim(),
      (body.metric || '').trim(),
      JSON.stringify(body.tools?.length ? body.tools : ['Figma', 'Photoshop']),
      JSON.stringify(body.deliverables || []),
      (body.challenge || '').trim(),
      (body.approach || '').trim(),
      body.accentStyle || 'single',
      body.featured ? 1 : 0
    )
    .run();

  return c.json({ ok: true, id }, 201);
});

app.put('/api/admin/projects/:id', async (c) => {
  if (!(await requireAdmin(c))) return c.json({ error: 'Unauthorized' }, 401);
  const id = c.req.param('id');
  const body = await c.req.json<{
    category: string;
    title: string;
    summary: string;
    metric: string;
    tools?: string[];
    deliverables?: string[];
    challenge?: string;
    approach?: string;
    accentStyle?: string;
    featured?: boolean;
  }>();

  if (body.featured) {
    await c.env.DB.prepare('UPDATE projects SET featured = 0').run();
  }

  await c.env.DB.prepare(
    `UPDATE projects
     SET category = ?, title = ?, summary = ?, metric = ?, tools_json = ?, deliverables_json = ?,
         challenge = ?, approach = ?, accent_style = ?, featured = ?
     WHERE id = ?`
  )
    .bind(
      body.category.trim(),
      body.title.trim(),
      (body.summary || '').trim(),
      (body.metric || '').trim(),
      JSON.stringify(body.tools?.length ? body.tools : ['Figma', 'Photoshop']),
      JSON.stringify(body.deliverables || []),
      (body.challenge || '').trim(),
      (body.approach || '').trim(),
      body.accentStyle || 'single',
      body.featured ? 1 : 0,
      id
    )
    .run();

  return c.json({ ok: true });
});

app.delete('/api/admin/projects/:id', async (c) => {
  if (!(await requireAdmin(c))) return c.json({ error: 'Unauthorized' }, 401);
  const id = c.req.param('id');
  await c.env.DB.prepare('DELETE FROM projects WHERE id = ?').bind(id).run();
  return c.json({ ok: true });
});

// Admin Testimonials CRUD
app.post('/api/admin/testimonials', async (c) => {
  if (!(await requireAdmin(c))) return c.json({ error: 'Unauthorized' }, 401);
  await ensureSchemaAndSeed(c.env.DB);
  const body = await c.req.json<{
    fakeQuote: string;
    realQuote: string;
    author: string;
    role: string;
  }>();

  if (!body.realQuote?.trim() || !body.author?.trim()) {
    return c.json({ error: 'Quote and author are required.' }, 400);
  }

  const id = crypto.randomUUID();
  await c.env.DB.prepare(
    `INSERT INTO testimonials (id, fake_quote, real_quote, author, role, sort_order)
     VALUES (?, ?, ?, ?, ?, 0)`
  )
    .bind(
      id,
      (body.fakeQuote || '"Basically broke LinkedIn overnight."').trim(),
      body.realQuote.trim(),
      body.author.trim(),
      (body.role || 'LinkedIn Creator').trim()
    )
    .run();

  return c.json({ ok: true, id }, 201);
});

app.delete('/api/admin/testimonials/:id', async (c) => {
  if (!(await requireAdmin(c))) return c.json({ error: 'Unauthorized' }, 401);
  const id = c.req.param('id');
  await c.env.DB.prepare('DELETE FROM testimonials WHERE id = ?').bind(id).run();
  return c.json({ ok: true });
});

// Admin Site Settings Update
app.put('/api/admin/settings', async (c) => {
  if (!(await requireAdmin(c))) return c.json({ error: 'Unauthorized' }, 401);
  await ensureSchemaAndSeed(c.env.DB);
  const body = await c.req.json<Record<string, string>>();
  const entries = Object.entries(body).filter(
    ([k, v]) => typeof k === 'string' && typeof v === 'string'
  );
  if (entries.length > 0) {
    await c.env.DB.batch(
      entries.map(([key, value]) =>
        c.env.DB.prepare(
          'INSERT INTO site_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
        ).bind(key, value.trim())
      )
    );
  }
  return c.json({ ok: true });
});

export default app;
