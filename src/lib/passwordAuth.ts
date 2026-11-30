import crypto from 'node:crypto';
import type { Request, Response } from 'express';

export interface PreauthorizedTeamAccount {
  email: string;
  name: string;
  role: 'SUPER_ADMIN';
  organization: string;
  profileType: 'JURISTE_AVOCAT';
}

export const PREAUTHORIZED_TEAM_ACCOUNTS: Record<string, PreauthorizedTeamAccount> = {
  'cra.djoman@gmail.com': {
    email: 'cra.djoman@gmail.com',
    name: 'Roméo Djoman',
    role: 'SUPER_ADMIN',
    organization: 'Socialeg',
    profileType: 'JURISTE_AVOCAT',
  },
  'kottiaemmanuel@gmail.com': {
    email: 'kottiaemmanuel@gmail.com',
    name: 'Emmanuel Kottia',
    role: 'SUPER_ADMIN',
    organization: 'Socialeg',
    profileType: 'JURISTE_AVOCAT',
  },
  'kpaulamani@gmail.com': {
    email: 'kpaulamani@gmail.com',
    name: 'Paul Amani',
    role: 'SUPER_ADMIN',
    organization: 'Socialeg',
    profileType: 'JURISTE_AVOCAT',
  },
};

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function getPreauthorizedAccount(email: string): PreauthorizedTeamAccount | null {
  return PREAUTHORIZED_TEAM_ACCOUNTS[normalizeEmail(email)] ?? null;
}

export function isValidEmailFormat(email: string): boolean {
  const normalized = normalizeEmail(email);
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalized) && normalized.length <= 254;
}

export interface PasswordValidationResult {
  valid: boolean;
  message?: string;
}

export function validatePasswordStrength(password: string): PasswordValidationResult {
  if (typeof password !== 'string' || password.length < 8) {
    return {
      valid: false,
      message: 'Le mot de passe doit contenir au moins 8 caractères.',
    };
  }
  if (password.length > 128) {
    return {
      valid: false,
      message: 'Le mot de passe ne doit pas dépasser 128 caractères.',
    };
  }
  if (!/[A-Za-zÀ-ÖØ-öø-ÿ]/.test(password)) {
    return {
      valid: false,
      message: 'Le mot de passe doit inclure au moins une lettre.',
    };
  }
  if (!/\d/.test(password)) {
    return {
      valid: false,
      message: 'Le mot de passe doit inclure au moins un chiffre.',
    };
  }
  return { valid: true };
}

const SCRYPT_KEYLEN = 64;
const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1 } as const;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN, SCRYPT_PARAMS).toString('hex');
  return `scrypt$16384$8$1$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string | null | undefined): boolean {
  if (!storedHash || typeof password !== 'string') return false;
  const parts = storedHash.split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
  const [, nStr, rStr, pStr, salt, expectedHex] = parts;
  const N = Number(nStr);
  const r = Number(rStr);
  const p = Number(pStr);
  if (!Number.isFinite(N) || !Number.isFinite(r) || !Number.isFinite(p) || !salt || !expectedHex) {
    return false;
  }
  try {
    const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN, { N, r, p });
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export interface SessionTokenPayload {
  uid: string;
  email: string;
  iat: number;
  exp: number;
}

const SESSION_TOKEN_PREFIX = 'slg1';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
export const SESSION_COOKIE_NAME = 'socialeg_sid';

const EPHEMERAL_SECRET = crypto.randomBytes(32);

function getSessionSecret(): Buffer | string {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }
  return EPHEMERAL_SECRET;
}

function hmacSign(data: string): string {
  return crypto
    .createHmac('sha256', getSessionSecret())
    .update(data)
    .digest('base64url');
}

export function signSessionToken(uid: string, email: string): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionTokenPayload = {
    uid,
    email: normalizeEmail(email),
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = hmacSign(`${SESSION_TOKEN_PREFIX}.${encodedPayload}`);
  return `${SESSION_TOKEN_PREFIX}.${encodedPayload}.${signature}`;
}

export function isCustomSessionToken(token: string): boolean {
  return token.startsWith(`${SESSION_TOKEN_PREFIX}.`);
}

export function verifySessionToken(token: string): SessionTokenPayload | null {
  if (!token || !isCustomSessionToken(token)) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [prefix, encodedPayload, providedSig] = parts;
  if (prefix !== SESSION_TOKEN_PREFIX || !encodedPayload || !providedSig) return null;

  const expectedSig = hmacSign(`${prefix}.${encodedPayload}`);
  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (providedBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as SessionTokenPayload;
    if (!parsed || typeof parsed.uid !== 'string' || typeof parsed.email !== 'string') {
      return null;
    }
    const now = Math.floor(Date.now() / 1000);
    if (typeof parsed.exp !== 'number' || parsed.exp <= now) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function readCookie(req: Request, name: string): string | null {
  const header = req.headers.cookie;
  if (!header) return null;
  const pairs = header.split(';');
  for (const pair of pairs) {
    const eqIndex = pair.indexOf('=');
    if (eqIndex === -1) continue;
    const key = pair.slice(0, eqIndex).trim();
    if (key === name) {
      try {
        return decodeURIComponent(pair.slice(eqIndex + 1).trim());
      } catch {
        return pair.slice(eqIndex + 1).trim();
      }
    }
  }
  return null;
}

function isSecureRequest(req: Request): boolean {
  const protoHeader = req.headers['x-forwarded-proto'];
  if (typeof protoHeader === 'string') {
    return protoHeader.split(',')[0].trim() === 'https';
  }
  return req.secure;
}

export function setSessionCookie(req: Request, res: Response, token: string): void {
  const secure = isSecureRequest(req);
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];
  if (secure) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.append('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(req: Request, res: Response): void {
  const secure = isSecureRequest(req);
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'Max-Age=0',
    'Expires=Thu, 01 Jan 1970 00:00:00 GMT',
  ];
  if (secure) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.append('Set-Cookie', parts.join('; '));
}

export function isAllowedMutationOrigin(req: Request): boolean {
  const origin = req.headers.origin;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const requestedWith = req.headers['x-requested-with'];

  if (requestedWith === 'XMLHttpRequest') {
    if (!origin) return true;
  }
  if (!origin) {
    return true;
  }
  if (!host || typeof host !== 'string') {
    return false;
  }
  try {
    const parsedOrigin = new URL(origin);
    const expectedHost = host.split(',')[0].trim().toLowerCase();
    return parsedOrigin.host.toLowerCase() === expectedHost;
  } catch {
    return false;
  }
}
