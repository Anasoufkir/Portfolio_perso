-- Schéma initial du portfolio, exécuté automatiquement par le conteneur
-- PostgreSQL au tout premier démarrage (volume vide). Idempotent.
-- Les colonnes de démo des projets sont ajoutées ensuite par
-- migrations/002_add_project_demo_fields.sql.

CREATE TABLE IF NOT EXISTS portfolio_profile (
  id          SERIAL PRIMARY KEY,
  name        TEXT,
  title       TEXT,
  description TEXT,
  email       TEXT,
  linkedin    TEXT,
  github      TEXT,
  website     TEXT,
  location    TEXT,
  available   BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS experiences (
  id         SERIAL PRIMARY KEY,
  sort_order INTEGER NOT NULL DEFAULT 0,
  period     TEXT,
  type       TEXT,
  title      TEXT,
  company    TEXT,
  location   TEXT,
  badge      TEXT,
  points     TEXT[] NOT NULL DEFAULT '{}',
  techs      TEXT[] NOT NULL DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS projects (
  id          SERIAL PRIMARY KEY,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  title       TEXT,
  category    TEXT,
  description TEXT,
  stack       TEXT[] NOT NULL DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS skills (
  id         SERIAL PRIMARY KEY,
  sort_order INTEGER NOT NULL DEFAULT 0,
  category   TEXT,
  items      TEXT[] NOT NULL DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS certifications (
  id         SERIAL PRIMARY KEY,
  sort_order INTEGER NOT NULL DEFAULT 0,
  name       TEXT,
  issuer     TEXT
);

CREATE TABLE IF NOT EXISTS admin_users (
  id            SERIAL PRIMARY KEY,
  username      TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
