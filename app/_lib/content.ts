// Lecture du contenu du portfolio depuis PostgreSQL.
//
// Au premier accès, le schéma est créé s'il manque et une base neuve est
// remplie avec le contenu par défaut (default-content.ts). Ce remplissage n'a
// lieu qu'une fois (marqueur dans portfolio_meta) : ce qui est ensuite modifié
// ou supprimé depuis l'admin n'est jamais réécrasé.
// Si la base est injoignable, le site affiche le contenu par défaut.
import { Pool, type PoolClient } from 'pg';
import {
  cvExperiences, defaultCertifications, defaultData, defaultExperiences, defaultProfile,
  defaultProjects, defaultSkills, type PageData,
} from './default-content';

const globalForPg = globalThis as unknown as { portfolioPool?: Pool };
export const pool = globalForPg.portfolioPool ?? new Pool({ connectionString: process.env.DATABASE_URL });
globalForPg.portfolioPool = pool;

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS portfolio_profile (
  id SERIAL PRIMARY KEY, name TEXT, title TEXT, description TEXT, email TEXT,
  linkedin TEXT, github TEXT, website TEXT, location TEXT, available BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE TABLE IF NOT EXISTS experiences (
  id SERIAL PRIMARY KEY, sort_order INTEGER NOT NULL DEFAULT 0, period TEXT, type TEXT, title TEXT,
  company TEXT, location TEXT, badge TEXT, points TEXT[] NOT NULL DEFAULT '{}', techs TEXT[] NOT NULL DEFAULT '{}'
);
CREATE TABLE IF NOT EXISTS projects (
  id SERIAL PRIMARY KEY, sort_order INTEGER NOT NULL DEFAULT 0, title TEXT, category TEXT,
  description TEXT, stack TEXT[] NOT NULL DEFAULT '{}'
);
ALTER TABLE projects
  ADD COLUMN IF NOT EXISTS slug TEXT,
  ADD COLUMN IF NOT EXISTS long_description TEXT,
  ADD COLUMN IF NOT EXISTS repo_url TEXT,
  ADD COLUMN IF NOT EXISTS demo_url TEXT,
  ADD COLUMN IF NOT EXISTS images TEXT[] DEFAULT '{}';
CREATE UNIQUE INDEX IF NOT EXISTS projects_slug_idx ON projects (slug) WHERE slug IS NOT NULL;
CREATE TABLE IF NOT EXISTS skills (
  id SERIAL PRIMARY KEY, sort_order INTEGER NOT NULL DEFAULT 0, category TEXT, items TEXT[] NOT NULL DEFAULT '{}'
);
CREATE TABLE IF NOT EXISTS certifications (
  id SERIAL PRIMARY KEY, sort_order INTEGER NOT NULL DEFAULT 0, name TEXT, issuer TEXT
);
CREATE TABLE IF NOT EXISTS portfolio_meta (key TEXT PRIMARY KEY, value TEXT);
`;

const SEED_KEY = 'default_content_seeded';
let ready: Promise<void> | null = null;

async function isEmpty(client: PoolClient, table: string) {
  const { rows } = await client.query(`SELECT NOT EXISTS (SELECT 1 FROM ${table}) AS empty`);
  return rows[0].empty as boolean;
}

async function seed(client: PoolClient) {
  await client.query('BEGIN');
  try {
    // Un seul processus fait le remplissage, même si plusieurs requêtes arrivent en même temps.
    await client.query('SELECT pg_advisory_xact_lock(424242)');
    await client.query(SCHEMA_SQL);
    const done = await client.query('SELECT 1 FROM portfolio_meta WHERE key = $1', [SEED_KEY]);
    if (done.rowCount) { await client.query('COMMIT'); return; }

    // On ne remplit que les sections vides : rien de ce qui existe déjà n'est touché.
    if (await isEmpty(client, 'portfolio_profile')) {
      const p = defaultProfile;
      await client.query(
        `INSERT INTO portfolio_profile (name, title, description, email, linkedin, github, website, location, available)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [p.name, p.title, p.description, p.email, p.linkedin, p.github, p.website, p.location, !!p.available],
      );
    } else {
      // Profil existant mais incomplet (cas du VPS) : on complète seulement les champs vides.
      const p = defaultProfile;
      await client.query(
        `UPDATE portfolio_profile SET
           name = COALESCE(NULLIF(name, ''), $1), title = COALESCE(NULLIF(title, ''), $2),
           description = COALESCE(NULLIF(description, ''), $3), email = COALESCE(NULLIF(email, ''), $4),
           linkedin = COALESCE(NULLIF(linkedin, ''), $5), github = COALESCE(NULLIF(github, ''), $6),
           website = COALESCE(NULLIF(website, ''), $7), location = COALESCE(NULLIF(location, ''), $8)`,
        [p.name, p.title, p.description, p.email, p.linkedin, p.github, p.website, p.location],
      );
    }
    if (await isEmpty(client, 'experiences')) {
      for (const [i, e] of defaultExperiences.entries()) {
        await client.query(
          `INSERT INTO experiences (sort_order, period, type, title, company, location, badge, points, techs)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
          [i, e.period, e.type, e.title, e.company, e.location, e.badge, e.points, e.techs],
        );
      }
    }
    if (await isEmpty(client, 'projects')) {
      for (const [i, p] of defaultProjects.entries()) {
        await client.query(
          `INSERT INTO projects (sort_order, title, category, description, stack, slug, long_description, repo_url, demo_url, images)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
          [i, p.title, p.category, p.description, p.stack, p.slug, p.long_description || null, p.repo_url || null, p.demo_url || null, p.images || []],
        );
      }
    }
    if (await isEmpty(client, 'skills')) {
      for (const [i, s] of defaultSkills.entries()) {
        await client.query('INSERT INTO skills (sort_order, category, items) VALUES ($1,$2,$3)', [i, s.category, s.items]);
      }
    }
    if (await isEmpty(client, 'certifications')) {
      for (const [i, c] of defaultCertifications.entries()) {
        await client.query('INSERT INTO certifications (sort_order, name, issuer) VALUES ($1,$2,$3)', [i, c.name, c.issuer]);
      }
    }
    await client.query('INSERT INTO portfolio_meta (key, value) VALUES ($1, now()::text)', [SEED_KEY]);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  }
}

// Noms de clients à ne jamais afficher : retirés des textes déjà enregistrés en base
// (contenu inséré par une version précédente ou saisi dans l'admin).
const CLIENT = '(?:Groupe ADF|SFEI|1Life)';
const clientRules: [RegExp, string][] = [
  [new RegExp(`\\s*\\((?:dont\\s+)?${CLIENT}[^)]*\\)`, 'g'), ''],
  [new RegExp(`,\\s*dont\\s+${CLIENT}[^.:;]*`, 'g'), ''],
  [/(\d+\+?) entreprises françaises/g, '$1 clients français et internationaux'],
  [new RegExp(`\\b${CLIENT}\\b`, 'g'), 'un client'],
];

export function scrubClientNames(text: string): string;
export function scrubClientNames(text: string | null): string | null;
export function scrubClientNames(text: string | null) {
  if (!text) return text;
  return clientRules.reduce((t, [re, by]) => t.replace(re, by), text);
}

async function scrubDatabase(client: PoolClient) {
  const fix = async (table: string, cols: string[], arrays: string[] = []) => {
    const { rows } = await client.query(`SELECT id, ${[...cols, ...arrays].join(', ')} FROM ${table}`);
    for (const row of rows) {
      const sets: string[] = [];
      const values: unknown[] = [];
      for (const c of cols) {
        const v = scrubClientNames(row[c]);
        if (v !== row[c]) { values.push(v); sets.push(`${c} = $${values.length}`); }
      }
      for (const c of arrays) {
        const arr: string[] = row[c] || [];
        const v = arr.map(x => scrubClientNames(x));
        if (v.some((x, i) => x !== arr[i])) { values.push(v); sets.push(`${c} = $${values.length}`); }
      }
      if (sets.length) {
        values.push(row.id);
        await client.query(`UPDATE ${table} SET ${sets.join(', ')} WHERE id = $${values.length}`, values);
      }
    }
  };
  await fix('portfolio_profile', ['title', 'description']);
  await fix('experiences', ['title', 'company', 'badge'], ['points']);
  await fix('projects', ['title', 'description', 'long_description']);
}

// Les missions affichées viennent de cvExperiences : on aligne une fois les points
// stockés en base (repris dans l'admin) sur ce texte, pour retirer l'ancienne formulation.
const MISSIONS_KEY = 'missions_rewrite_v2';

async function syncMissions(client: PoolClient) {
  const done = await client.query('SELECT 1 FROM portfolio_meta WHERE key = $1', [MISSIONS_KEY]);
  if (done.rowCount) return;
  for (const [title, cv] of Object.entries(cvExperiences)) {
    await client.query('UPDATE experiences SET points = $1 WHERE title = $2', [cv.tasks, title]);
  }
  await client.query("UPDATE experiences SET location = 'Casablanca' WHERE company = 'Kazacube'");
  await client.query('INSERT INTO portfolio_meta (key, value) VALUES ($1, now()::text)', [MISSIONS_KEY]);
}

// Le projet check_sec s'affiche sous le nom ServerGuard (le dépôt GitHub garde son nom).
const SERVERGUARD_KEY = 'serverguard_rename';

async function renameServerGuard(client: PoolClient) {
  const done = await client.query('SELECT 1 FROM portfolio_meta WHERE key = $1', [SERVERGUARD_KEY]);
  if (done.rowCount) return;
  await client.query(
    `UPDATE projects SET title = 'ServerGuard',
       description = replace(description, 'check_sec', 'ServerGuard'),
       long_description = replace(long_description, 'check_sec', 'ServerGuard')
     WHERE slug = 'check-sec' OR title = 'check_sec'`,
  );
  await client.query('INSERT INTO portfolio_meta (key, value) VALUES ($1, now()::text)', [SERVERGUARD_KEY]);
}

/** Crée le schéma et remplit une base neuve (une seule fois par processus). */
export function ensureContent(): Promise<void> {
  if (!ready) {
    ready = (async () => {
      const client = await pool.connect();
      try { await seed(client); await syncMissions(client); await renameServerGuard(client); await scrubDatabase(client); } finally { client.release(); }
    })().catch(err => { ready = null; throw err; });
  }
  return ready;
}

export async function getPortfolioData(): Promise<PageData> {
  try {
    await ensureContent();
    const [profile, experiences, projects, skills, certifications] = await Promise.all([
      pool.query('SELECT * FROM portfolio_profile ORDER BY id DESC LIMIT 1'),
      pool.query('SELECT * FROM experiences ORDER BY sort_order ASC, id ASC'),
      pool.query('SELECT * FROM projects ORDER BY sort_order ASC, id ASC'),
      pool.query('SELECT * FROM skills ORDER BY sort_order ASC, id ASC'),
      pool.query('SELECT * FROM certifications ORDER BY sort_order ASC, id ASC'),
    ]);
    // Filet de sécurité : aucun nom de client n'est affiché, même saisi après coup dans l'admin.
    return scrubDeep({
      profile: { ...defaultProfile, ...stripEmpty(profile.rows[0] || {}) },
      experiences: experiences.rows,
      projects: projects.rows,
      skills: skills.rows,
      certifications: certifications.rows,
    });
  } catch (err) {
    console.error('Lecture du contenu impossible, affichage du contenu par défaut :', err);
    return defaultData;
  }
}

export async function getProjectBySlug(slug: string) {
  try {
    await ensureContent();
    const { rows } = await pool.query('SELECT * FROM projects WHERE slug = $1 LIMIT 1', [slug]);
    return rows[0] || null;
  } catch (err) {
    console.error('Lecture du projet impossible :', err);
    return defaultProjects.find(p => p.slug === slug) || null;
  }
}

function scrubDeep<T>(value: T): T {
  if (typeof value === 'string') return scrubClientNames(value) as T;
  if (Array.isArray(value)) return value.map(v => scrubDeep(v)) as T;
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, scrubDeep(v)])) as T;
  }
  return value;
}

function stripEmpty<T extends Record<string, unknown>>(row: T): Partial<T> {
  return Object.fromEntries(Object.entries(row).filter(([, v]) => v !== null && v !== '')) as Partial<T>;
}
