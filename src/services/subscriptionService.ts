import Stripe from 'stripe';
import { and, asc, desc, eq } from 'drizzle-orm';
import { db } from '../db/index.ts';
import { payments, subscriptionPlans, subscriptions, users } from '../db/schema.ts';
import { createNotificationRecord, writeAuditLog } from '../db/repository.ts';
import type { PaymentProvider, SubscriptionPlanCode } from '../types/legal';

export interface SubscriptionPlanDefinition {
  code: SubscriptionPlanCode;
  name: string;
  tagline: string;
  billingCycle: 'MONTHLY' | 'ANNUAL';
  durationDays: number;
  priceXof: number;
  priceEurCents: number;
  priceEurDisplay: string;
  badge?: string;
  features: string[];
}

export const SUBSCRIPTION_PLANS: SubscriptionPlanDefinition[] = [
  {
    code: 'PRO_MONTHLY',
    name: 'Socialeg Pro Mensuel',
    tagline: 'Pour juristes, RH et praticiens en veille permanente.',
    billingCycle: 'MONTHLY',
    durationDays: 31,
    priceXof: 5000,
    priceEurCents: 790,
    priceEurDisplay: '7,90 € / mois',
    features: [
      'Accès illimité aux 10+ Analyses & Doctrine d’experts',
      'Téléchargement intégral des Revues & Magazines PDF',
      'Accès complet aux 44 lois, décrets, arrêtés & 106 articles CCI 1977',
      'Accès intégral aux 98 Fiches pratiques et modèles RH',
      'Exports officiels PDF & Word (.docx) de tous les codes et textes',
      'Priorité de prise de rendez-vous avec nos experts juridiques',
    ],
  },
  {
    code: 'PRO_ANNUAL',
    name: 'Socialeg Pro Annuel',
    tagline: '2 mois offerts — la formule privilégiée par les cabinets et DRH.',
    billingCycle: 'ANNUAL',
    durationDays: 366,
    priceXof: 48000,
    priceEurCents: 7500,
    priceEurDisplay: '75,00 € / an',
    badge: 'Meilleur rapport qualité-prix',
    features: [
      'Tous les avantages de Socialeg Pro Mensuel pendant 12 mois',
      'Économie de 20 % par rapport au tarif mensuel (soit 4 000 FCFA/mois)',
      'Exports PDF & Word (.docx) illimités pour vos dossiers contentieux',
      'Accès complet aux archives de la Revue Sociale Socialeg',
      'Alertes de veille juridique illimitées et collections thématiques',
    ],
  },
  {
    code: 'ENTERPRISE_ANNUAL',
    name: 'Socialeg Entreprise & Cabinet',
    tagline: 'Pour directions juridiques, cabinets d’avocats et groupes multi-sites.',
    billingCycle: 'ANNUAL',
    durationDays: 366,
    priceXof: 120000,
    priceEurCents: 18500,
    priceEurDisplay: '185,00 € / an',
    badge: 'Organisations & Cabinets',
    features: [
      'Tous les avantages de Socialeg Pro Annuel',
      'Accompagnement prioritaire sur les mises à jour JORCI / CNPS',
      'Exports illimités PDF & Word (.docx) avec références consolidées',
      'Accès prioritaire aux consultations d’experts en droit social',
      'Facturation annuelle dédiée et justificatifs comptables',
    ],
  },
];

export function getPlanDefinition(code: string): SubscriptionPlanDefinition | null {
  return SUBSCRIPTION_PLANS.find((p) => p.code === code) || null;
}

export async function getActiveSubscriptionPlansFromDb(): Promise<SubscriptionPlanDefinition[]> {
  try {
    const rows = await db
      .select()
      .from(subscriptionPlans)
      .where(eq(subscriptionPlans.isActive, true))
      .orderBy(asc(subscriptionPlans.sortOrder), asc(subscriptionPlans.code));
    if (rows.length === 0) return SUBSCRIPTION_PLANS;
    return rows.map((r) => ({
      code: r.code as SubscriptionPlanCode,
      name: r.name,
      tagline: r.tagline,
      billingCycle: (r.billingCycle === 'ANNUAL' ? 'ANNUAL' : 'MONTHLY') as 'MONTHLY' | 'ANNUAL',
      durationDays: r.durationDays,
      priceXof: r.priceXof,
      priceEurCents: r.priceEurCents,
      priceEurDisplay: r.priceEurDisplay,
      badge: r.badge || undefined,
      features: Array.isArray(r.features) ? r.features : [],
    }));
  } catch {
    return SUBSCRIPTION_PLANS;
  }
}

export async function getPlanDefinitionFromDb(code: string): Promise<SubscriptionPlanDefinition | null> {
  try {
    const rows = await db
      .select()
      .from(subscriptionPlans)
      .where(eq(subscriptionPlans.code, code))
      .limit(1);
    if (rows.length > 0) {
      const r = rows[0];
      return {
        code: r.code as SubscriptionPlanCode,
        name: r.name,
        tagline: r.tagline,
        billingCycle: (r.billingCycle === 'ANNUAL' ? 'ANNUAL' : 'MONTHLY') as 'MONTHLY' | 'ANNUAL',
        durationDays: r.durationDays,
        priceXof: r.priceXof,
        priceEurCents: r.priceEurCents,
        priceEurDisplay: r.priceEurDisplay,
        badge: r.badge || undefined,
        features: Array.isArray(r.features) ? r.features : [],
      };
    }
  } catch {
    // fallback to static defaults
  }
  return getPlanDefinition(code);
}

export function getPaymentGatewaysStatus() {
  return {
    stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_SECRET_KEY.trim().length > 10),
    cinetpayConfigured: Boolean(
      process.env.CINETPAY_API_KEY &&
        process.env.CINETPAY_API_KEY.trim().length > 5 &&
        process.env.CINETPAY_SITE_ID &&
        process.env.CINETPAY_SITE_ID.trim().length > 2
    ),
  };
}

function getStripeClient(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) return null;
  return new Stripe(key);
}

function getStripePriceEnv(plan: SubscriptionPlanCode): string | undefined {
  switch (plan) {
    case 'PRO_MONTHLY':
      return process.env.STRIPE_PRICE_PRO_MONTHLY?.trim() || undefined;
    case 'PRO_ANNUAL':
      return process.env.STRIPE_PRICE_PRO_ANNUAL?.trim() || undefined;
    case 'ENTERPRISE_ANNUAL':
      return process.env.STRIPE_PRICE_ENTERPRISE_ANNUAL?.trim() || undefined;
  }
}

export async function activateUserSubscription(params: {
  userUid: string;
  planCode: SubscriptionPlanCode;
  provider: PaymentProvider;
  transactionId: string;
  amount: number;
  currency: string;
  paymentMethod?: string | null;
  externalCustomerId?: string | null;
  externalSubscriptionId?: string | null;
  actorName?: string;
  actorRole?: string;
}) {
  const plan = await getPlanDefinitionFromDb(params.planCode);
  if (!plan) throw new Error(`Formule d'abonnement inconnue : ${params.planCode}`);

  const now = new Date();
  const endDate = new Date(now.getTime() + plan.durationDays * 24 * 60 * 60 * 1000);
  const subId = `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  // Mark any previously active subscriptions for this user as superseded/canceled cleanly
  await db
    .update(subscriptions)
    .set({
      status: 'CANCELED',
      canceledAt: now,
      updatedAt: now,
    })
    .where(and(eq(subscriptions.userUid, params.userUid), eq(subscriptions.status, 'ACTIVE')));

  const [createdSub] = await db
    .insert(subscriptions)
    .values({
      id: subId,
      userUid: params.userUid,
      plan: plan.code,
      billingCycle: plan.billingCycle,
      status: 'ACTIVE',
      provider: params.provider,
      externalCustomerId: params.externalCustomerId || null,
      externalSubscriptionId: params.externalSubscriptionId || null,
      amount: params.amount,
      currency: params.currency,
      startDate: now,
      endDate,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  const existingPayment = await db
    .select()
    .from(payments)
    .where(eq(payments.transactionId, params.transactionId))
    .limit(1);

  if (existingPayment.length > 0) {
    await db
      .update(payments)
      .set({
        subscriptionId: createdSub.id,
        status: 'COMPLETED',
        paymentMethod: params.paymentMethod || existingPayment[0].paymentMethod,
        updatedAt: now,
      })
      .where(eq(payments.id, existingPayment[0].id));
  } else {
    await db.insert(payments).values({
      id: `pay-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      userUid: params.userUid,
      subscriptionId: createdSub.id,
      transactionId: params.transactionId,
      amount: params.amount,
      currency: params.currency,
      status: 'COMPLETED',
      provider: params.provider,
      paymentMethod: params.paymentMethod || params.provider,
      metadata: { plan: plan.code, billingCycle: plan.billingCycle },
      createdAt: now,
      updatedAt: now,
    });
  }

  await db
    .update(users)
    .set({
      subscriptionStatus: 'ACTIVE',
      subscriptionPlan: plan.code,
      subscriptionEndsAt: endDate,
      updatedAt: now,
    })
    .where(eq(users.uid, params.userUid));

  await createNotificationRecord({
    userUid: params.userUid,
    title: `Abonnement ${plan.name} activé`,
    body: `Votre accès intégral Socialeg Pro est actif jusqu'au ${endDate.toLocaleDateString('fr-FR')}. Vous pouvez désormais lire toutes les analyses, télécharger les revues PDF et exporter les textes en PDF/Word.`,
    category: 'ABONNEMENT',
    linkPath: '/abonnements',
  });

  await writeAuditLog({
    actor: params.actorName || 'Passerelle de paiement',
    actorUid: params.userUid,
    role: params.actorRole || 'SYSTEME',
    action: 'ACTIVATION_ABONNEMENT',
    resourceType: 'subscriptions',
    target: `${plan.code} (${params.provider})`,
    details: `Abonnement activé pour ${params.userUid} · tx=${params.transactionId} · ${params.amount} ${params.currency}.`,
  });

  return createdSub;
}

export async function revokeUserSubscription(params: {
  userUid: string;
  actorName: string;
  actorUid?: string | null;
  actorRole: string;
  reason: string;
}) {
  const now = new Date();
  const activeSubs = await db
    .select()
    .from(subscriptions)
    .where(and(eq(subscriptions.userUid, params.userUid), eq(subscriptions.status, 'ACTIVE')))
    .orderBy(desc(subscriptions.createdAt));

  // Cancel recurring Stripe subscription if present and configured
  const stripe = getStripeClient();
  for (const sub of activeSubs) {
    if (stripe && sub.provider === 'STRIPE' && sub.externalSubscriptionId) {
      try {
        await stripe.subscriptions.cancel(sub.externalSubscriptionId);
      } catch (err) {
        console.error('[Stripe Cancel Error]:', err);
      }
    }
  }

  await db
    .update(subscriptions)
    .set({
      status: 'CANCELED',
      canceledAt: now,
      updatedAt: now,
    })
    .where(and(eq(subscriptions.userUid, params.userUid), eq(subscriptions.status, 'ACTIVE')));

  await db
    .update(users)
    .set({
      subscriptionStatus: 'CANCELED',
      subscriptionEndsAt: now,
      updatedAt: now,
    })
    .where(eq(users.uid, params.userUid));

  await writeAuditLog({
    actor: params.actorName,
    actorUid: params.actorUid || null,
    role: params.actorRole,
    action: 'RESILIATION_ABONNEMENT',
    resourceType: 'subscriptions',
    target: params.userUid,
    details: params.reason,
  });
}

// ---------- STRIPE (INTERNATIONAL RECURRING SUBSCRIPTIONS) ----------

export async function createStripeSubscriptionCheckout(params: {
  userUid: string;
  userEmail: string;
  userName: string;
  planCode: SubscriptionPlanCode;
  baseUrl: string;
}) {
  const plan = await getPlanDefinitionFromDb(params.planCode);
  if (!plan) {
    return { ok: false as const, status: 400, error: 'Formule d’abonnement invalide.' };
  }

  const stripe = getStripeClient();
  if (!stripe) {
    return {
      ok: false as const,
      status: 503,
      configured: false,
      setupRequired: 'STRIPE' as const,
      error:
        'Stripe n’est pas encore configuré sur cet environnement. Ajoutez STRIPE_SECRET_KEY et STRIPE_WEBHOOK_SECRET dans les variables d’environnement pour activer les abonnements par carte internationale.',
    };
  }

  const configuredPriceId = getStripePriceEnv(plan.code);
  const lineItem: Stripe.Checkout.SessionCreateParams.LineItem = configuredPriceId
    ? { price: configuredPriceId, quantity: 1 }
    : {
        price_data: {
          currency: 'eur',
          unit_amount: plan.priceEurCents,
          recurring: {
            interval: plan.billingCycle === 'ANNUAL' ? 'year' : 'month',
          },
          product_data: {
            name: plan.name,
            description: plan.tagline,
          },
        },
        quantity: 1,
      };

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    customer_email: params.userEmail,
    line_items: [lineItem],
    client_reference_id: params.userUid,
    metadata: {
      userUid: params.userUid,
      planCode: plan.code,
    },
    subscription_data: {
      metadata: {
        userUid: params.userUid,
        planCode: plan.code,
      },
    },
    success_url: `${params.baseUrl}/paiement/retour?provider=stripe&status=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${params.baseUrl}/abonnements?provider=stripe&status=cancel`,
  });

  await db.insert(payments).values({
    id: `pay-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    userUid: params.userUid,
    transactionId: session.id,
    amount: Math.round(plan.priceEurCents / 100),
    currency: 'EUR',
    status: 'PENDING',
    provider: 'STRIPE',
    paymentMethod: 'CARD_STRIPE',
    metadata: { planCode: plan.code, checkoutSessionId: session.id },
  });

  return {
    ok: true as const,
    checkoutUrl: session.url,
    sessionId: session.id,
  };
}

export async function handleStripeWebhookEvent(rawBody: Buffer, signatureHeader: string | undefined) {
  const stripe = getStripeClient();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!stripe || !webhookSecret) {
    throw new Error('Configuration Stripe Webhook manquante.');
  }
  if (!signatureHeader) {
    throw new Error('Signature Stripe-Signature manquante.');
  }

  const event = stripe.webhooks.constructEvent(rawBody, signatureHeader, webhookSecret);

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const userUid = session.metadata?.userUid || session.client_reference_id;
    const planCode = (session.metadata?.planCode || 'PRO_MONTHLY') as SubscriptionPlanCode;
    if (userUid && (await getPlanDefinitionFromDb(planCode))) {
      await activateUserSubscription({
        userUid,
        planCode,
        provider: 'STRIPE',
        transactionId: session.id,
        amount: Math.round((session.amount_total || 0) / 100),
        currency: (session.currency || 'eur').toUpperCase(),
        paymentMethod: 'CARTE_STRIPE',
        externalCustomerId: typeof session.customer === 'string' ? session.customer : null,
        externalSubscriptionId: typeof session.subscription === 'string' ? session.subscription : null,
      });
    }
  } else if (event.type === 'customer.subscription.deleted') {
    const sub = event.data.object as Stripe.Subscription;
    const userUid = sub.metadata?.userUid;
    if (userUid) {
      await revokeUserSubscription({
        userUid,
        actorName: 'Stripe Webhook',
        actorRole: 'SYSTEME',
        reason: `Abonnement Stripe résilié (${sub.id}).`,
      });
    }
  } else if (event.type === 'invoice.payment_failed') {
    const invoice = event.data.object as Stripe.Invoice;
    const customerId = typeof invoice.customer === 'string' ? invoice.customer : null;
    if (customerId) {
      const matched = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.externalCustomerId, customerId))
        .orderBy(desc(subscriptions.createdAt))
        .limit(1);
      if (matched.length > 0) {
        await db
          .update(users)
          .set({ subscriptionStatus: 'PAST_DUE', updatedAt: new Date() })
          .where(eq(users.uid, matched[0].userUid));
      }
    }
  }

  return { received: true, type: event.type };
}

// ---------- CINETPAY (LOCAL CÔTE D'IVOIRE MOBILE MONEY SUBSCRIPTIONS) ----------

export async function createCinetPaySubscriptionCheckout(params: {
  userUid: string;
  userEmail: string;
  userName: string;
  userPhone?: string | null;
  planCode: SubscriptionPlanCode;
  baseUrl: string;
}) {
  const plan = await getPlanDefinitionFromDb(params.planCode);
  if (!plan) {
    return { ok: false as const, status: 400, error: 'Formule d’abonnement invalide.' };
  }

  const apiKey = process.env.CINETPAY_API_KEY?.trim();
  const siteId = process.env.CINETPAY_SITE_ID?.trim();
  if (!apiKey || !siteId) {
    return {
      ok: false as const,
      status: 503,
      configured: false,
      setupRequired: 'CINETPAY' as const,
      error:
        'CinetPay n’est pas encore configuré sur cet environnement. Ajoutez CINETPAY_API_KEY et CINETPAY_SITE_ID dans les variables d’environnement pour activer les paiements Orange Money, MTN MoMo, Wave et Moov Money.',
    };
  }

  const transactionId = `SOC-${plan.code.slice(0, 6)}-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const nameParts = (params.userName || 'Utilisateur Socialeg').trim().split(/\s+/);
  const firstName = nameParts[0] || 'Utilisateur';
  const lastName = nameParts.slice(1).join(' ') || 'Socialeg';

  await db.insert(payments).values({
    id: `pay-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    userUid: params.userUid,
    transactionId,
    amount: plan.priceXof,
    currency: 'XOF',
    status: 'PENDING',
    provider: 'CINETPAY',
    paymentMethod: 'MOBILE_MONEY_CI',
    metadata: {
      planCode: plan.code,
      userUid: params.userUid,
      billingCycle: plan.billingCycle,
    },
  });

  const payload = {
    apikey: apiKey,
    site_id: siteId,
    transaction_id: transactionId,
    amount: plan.priceXof,
    currency: 'XOF',
    alternative_currency: '',
    description: `Abonnement ${plan.name} - Socialeg`,
    customer_id: params.userUid,
    customer_name: lastName,
    customer_surname: firstName,
    customer_email: params.userEmail,
    customer_phone_number: params.userPhone || '+2250700000000',
    customer_address: 'Abidjan',
    customer_city: 'Abidjan',
    customer_country: 'CI',
    customer_state: 'CI',
    customer_zip_code: '00225',
    notify_url: `${params.baseUrl}/api/v1/webhooks/cinetpay`,
    return_url: `${params.baseUrl}/paiement/retour?provider=cinetpay&tx=${encodeURIComponent(transactionId)}`,
    channels: 'ALL',
    metadata: JSON.stringify({ userUid: params.userUid, planCode: plan.code }),
    lang: 'FR',
  };

  const response = await fetch('https://api-checkout.cinetpay.com/v2/payment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = (await response.json()) as {
    code?: string;
    message?: string;
    description?: string;
    data?: { payment_url?: string; payment_token?: string };
  };

  if (!response.ok || data.code !== '201' || !data.data?.payment_url) {
    await db
      .update(payments)
      .set({ status: 'FAILED', updatedAt: new Date() })
      .where(eq(payments.transactionId, transactionId));
    return {
      ok: false as const,
      status: 502,
      error: data.description || data.message || 'Impossible d’initialiser le guichet CinetPay.',
    };
  }

  return {
    ok: true as const,
    paymentUrl: data.data.payment_url,
    transactionId,
  };
}

export async function verifyAndProcessCinetPayTransaction(transactionId: string) {
  const apiKey = process.env.CINETPAY_API_KEY?.trim();
  const siteId = process.env.CINETPAY_SITE_ID?.trim();
  if (!apiKey || !siteId) {
    throw new Error('Identifiants CinetPay absents pour la vérification serveur.');
  }

  const [paymentRow] = await db
    .select()
    .from(payments)
    .where(eq(payments.transactionId, transactionId))
    .limit(1);

  if (!paymentRow) {
    return { verified: false, status: 'NOT_FOUND' as const };
  }

  if (paymentRow.status === 'COMPLETED') {
    return { verified: true, status: 'COMPLETED' as const };
  }

  const verifyResponse = await fetch('https://api-checkout.cinetpay.com/v2/payment/check', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      apikey: apiKey,
      site_id: siteId,
      transaction_id: transactionId,
    }),
  });

  const checkData = (await verifyResponse.json()) as {
    code?: string;
    data?: {
      status?: string;
      amount?: string | number;
      currency?: string;
      payment_method?: string;
      operator_id?: string;
    };
  };

  const remoteStatus = checkData.data?.status;
  if (checkData.code === '00' && remoteStatus === 'ACCEPTED') {
    const planCode = ((paymentRow.metadata as Record<string, string>)?.planCode ||
      'PRO_MONTHLY') as SubscriptionPlanCode;

    await activateUserSubscription({
      userUid: paymentRow.userUid,
      planCode,
      provider: 'CINETPAY',
      transactionId,
      amount: Number(checkData.data?.amount || paymentRow.amount),
      currency: checkData.data?.currency || paymentRow.currency,
      paymentMethod: checkData.data?.payment_method || 'MOBILE_MONEY_CI',
    });

    return { verified: true, status: 'COMPLETED' as const };
  }

  if (remoteStatus === 'REFUSED' || remoteStatus === 'CANCELLED') {
    await db
      .update(payments)
      .set({ status: 'FAILED', updatedAt: new Date() })
      .where(eq(payments.id, paymentRow.id));
    return { verified: false, status: 'FAILED' as const };
  }

  return { verified: false, status: 'PENDING' as const };
}
