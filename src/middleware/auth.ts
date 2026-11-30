import type { NextFunction, Request, Response } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { count, eq } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import { users } from '../db/schema.ts';
import type { SubscriptionPlanCode, SubscriptionStatus, UserProfile, UserRole } from '../types/legal';

export const SUPER_ADMIN_EMAILS = new Set<string>([
  'cra.djoman@gmail.com',
  'kottiaemmanuel@gmail.com',
  'kpaulamani@gmail.com',
]);

export const STAFF_ROLES: UserRole[] = [
  'SUPER_ADMIN',
  'ADMIN_DOCUMENTAIRE',
  'JURISTE_VALIDATEUR',
  'EDITEUR_JURIDIQUE',
  'CONTRIBUTEUR',
];

export interface DbUserRecord {
  id: number;
  uid: string;
  email: string;
  name: string;
  organization: string | null;
  phone: string | null;
  avatarUrl: string | null;
  profileType: string;
  role: UserRole;
  subscriptionStatus: string;
  subscriptionPlan: string | null;
  subscriptionEndsAt: Date | null;
  emailVerified: boolean;
  isActive: boolean;
}

export function hasUserProAccess(dbUser?: DbUserRecord | null): boolean {
  if (!dbUser || !dbUser.isActive) return false;
  if (STAFF_ROLES.includes(dbUser.role)) return true;
  if (dbUser.subscriptionStatus === 'ACTIVE') {
    if (!dbUser.subscriptionEndsAt) return true;
    return new Date(dbUser.subscriptionEndsAt).getTime() > Date.now();
  }
  return false;
}

export function serializeUserProfile(dbUser: DbUserRecord): UserProfile {
  const pro = hasUserProAccess(dbUser);
  const rawStatus = (dbUser.subscriptionStatus || 'FREE') as SubscriptionStatus;
  const effectiveStatus: SubscriptionStatus =
    rawStatus === 'ACTIVE' && dbUser.subscriptionEndsAt && new Date(dbUser.subscriptionEndsAt).getTime() <= Date.now()
      ? 'FREE'
      : rawStatus;

  return {
    id: dbUser.uid,
    name: dbUser.name,
    email: dbUser.email,
    organization: dbUser.organization || undefined,
    phone: dbUser.phone || undefined,
    avatarUrl: dbUser.avatarUrl || undefined,
    profileType: (dbUser.profileType || 'EMPLOYEUR_RH') as UserProfile['profileType'],
    role: dbUser.role,
    emailVerified: dbUser.emailVerified,
    subscriptionStatus: effectiveStatus,
    subscriptionPlan: (dbUser.subscriptionPlan || null) as SubscriptionPlanCode | null,
    subscriptionEndsAt: dbUser.subscriptionEndsAt ? new Date(dbUser.subscriptionEndsAt).toISOString() : null,
    hasProAccess: pro,
  };
}

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  dbUser?: DbUserRecord;
}

export async function getOrCreateUser(decoded: DecodedIdToken): Promise<DbUserRecord> {
  const email = (decoded.email || '').trim().toLowerCase();
  const isVerifiedEmail = Boolean(decoded.email_verified);
  const isSuperAdminEmail = isVerifiedEmail && SUPER_ADMIN_EMAILS.has(email);
  const displayName = (decoded.name || email.split('@')[0] || 'Utilisateur Socialeg').trim();

  try {
    const existing = await db.select().from(users).where(eq(users.uid, decoded.uid)).limit(1);
    if (existing.length > 0) {
      const current = existing[0];
      const currentRole = current.role as UserRole;
      const shouldPromoteToSuperAdmin = isSuperAdminEmail && currentRole !== 'SUPER_ADMIN';

      const [updated] = await db
        .update(users)
        .set({
          email: email || current.email,
          emailVerified: Boolean(isVerifiedEmail || current.emailVerified),
          lastLoginAt: new Date(),
          updatedAt: new Date(),
          ...(shouldPromoteToSuperAdmin ? { role: 'SUPER_ADMIN' } : {}),
          ...(isSuperAdminEmail && !current.isActive ? { isActive: true } : {}),
        })
        .where(eq(users.uid, decoded.uid))
        .returning();

      return {
        ...updated,
        role: updated.role as UserRole,
      };
    }

    // Check whether any SUPER_ADMIN exists yet so the workspace owner / first admin gets bootstrapped cleanly
    const [{ totalAdmins }] = await db
      .select({ totalAdmins: count() })
      .from(users)
      .where(eq(users.role, 'SUPER_ADMIN'));

    const initialRole: UserRole =
      isSuperAdminEmail || (isVerifiedEmail && Number(totalAdmins) === 0)
        ? 'SUPER_ADMIN'
        : 'UTILISATEUR';

    const [inserted] = await db
      .insert(users)
      .values({
        uid: decoded.uid,
        email: email || `${decoded.uid}@socialeg.local`,
        name: displayName,
        profileType: initialRole === 'SUPER_ADMIN' ? 'JURISTE_AVOCAT' : 'EMPLOYEUR_RH',
        role: initialRole,
        emailVerified: isVerifiedEmail,
        isActive: true,
        lastLoginAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: email || `${decoded.uid}@socialeg.local`,
          emailVerified: isVerifiedEmail,
          lastLoginAt: new Date(),
          updatedAt: new Date(),
          ...(isSuperAdminEmail ? { role: 'SUPER_ADMIN', isActive: true } : {}),
        },
      })
      .returning();

    return {
      ...inserted,
      role: inserted.role as UserRole,
    };
  } catch (error) {
    console.error('Database user synchronization failed:', error);
    throw new Error('Impossible de synchroniser le profil utilisateur.', { cause: error });
  }
}

export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentification requise : jeton manquant.' });
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return res.status(401).json({ error: 'Authentification requise : jeton vide.' });
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;
    const dbUser = await getOrCreateUser(decoded);
    if (!dbUser.isActive) {
      return res.status(403).json({ error: 'Votre compte a été désactivé par un administrateur.' });
    }
    req.dbUser = dbUser;
    return next();
  } catch (error) {
    console.error('Firebase token verification error:', error);
    return res.status(401).json({ error: 'Session invalide ou expirée. Veuillez vous reconnecter.' });
  }
}

export async function optionalAuth(req: AuthRequest, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) return next();

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;
    req.dbUser = await getOrCreateUser(decoded);
  } catch {
    // Public route continues without authenticated session
  }
  return next();
}

export function requireRole(allowedRoles: UserRole[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.dbUser) {
      return res.status(401).json({ error: 'Authentification requise.' });
    }
    if (!allowedRoles.includes(req.dbUser.role)) {
      return res.status(403).json({
        error: `Accès refusé : le rôle « ${req.dbUser.role} » ne dispose pas des droits requis pour cette opération.`,
      });
    }
    return next();
  };
}

export const requireStaff = requireRole(STAFF_ROLES);
export const requireAdmin = requireRole(['SUPER_ADMIN', 'ADMIN_DOCUMENTAIRE']);
export const requireSuperAdmin = requireRole(['SUPER_ADMIN']);
