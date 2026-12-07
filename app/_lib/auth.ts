// Session admin signée (HMAC-SHA256) : le cookie contient une date d'expiration
// et une signature. Sans le secret, impossible de fabriquer un cookie valide.
import { createHmac, timingSafeEqual } from 'crypto';

export const SESSION_COOKIE = 'admin_session';
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 jours

function secret(): string | null {
  // SESSION_SECRET recommandé ; à défaut, dérivé des identifiants admin
  // (changer le mot de passe invalide alors toutes les sessions).
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  if (process.env.ADMIN_PASSWORD) {
    return createHmac('sha256', 'portfolio-admin-session')
      .update(`${process.env.ADMIN_USERNAME || 'admin'}:${process.env.ADMIN_PASSWORD}`)
      .digest('hex');
  }
  return null; // pas de configuration : aucune session possible
}

function sign(payload: string, key: string) {
  return createHmac('sha256', key).update(payload).digest('base64url');
}

export function safeEqual(a: string, b: string) {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

export function createSessionToken(): string | null {
  const key = secret();
  if (!key) return null;
  const payload = `v1.${Math.floor(Date.now() / 1000) + SESSION_MAX_AGE}`;
  return `${payload}.${sign(payload, key)}`;
}

export function isValidSessionToken(token: string | undefined | null): boolean {
  const key = secret();
  if (!key || !token) return false;
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'v1') return false;
  const exp = Number(parts[1]);
  if (!Number.isFinite(exp) || exp < Date.now() / 1000) return false;
  return safeEqual(parts[2], sign(`${parts[0]}.${parts[1]}`, key));
}

/** Vérifie les identifiants admin. Sans ADMIN_PASSWORD configuré, la connexion est refusée. */
export function checkCredentials(username: unknown, password: unknown): boolean {
  const expectedPass = process.env.ADMIN_PASSWORD;
  if (!expectedPass || typeof username !== 'string' || typeof password !== 'string') return false;
  const userOk = safeEqual(username, process.env.ADMIN_USERNAME || 'admin');
  const passOk = safeEqual(password, expectedPass);
  return userOk && passOk;
}
