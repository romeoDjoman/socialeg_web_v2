import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  CreditCard,
  Crown,
  Globe,
  Loader2,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { SubscriptionPlanCode } from '../types/legal';

export function SubscriptionPage() {
  const {
    user,
    hasProAccess,
    plans,
    paymentGatewaysStatus,
    subscriptions,
    authFetch,
    signInWithGoogle,
    cancelActiveSubscription,
  } = useApp();

  const [paymentChannel, setPaymentChannel] = useState<'CINETPAY' | 'STRIPE'>('CINETPAY');
  const [phoneInput, setPhoneInput] = useState(user?.phone || '');
  const [busyPlan, setBusyPlan] = useState<SubscriptionPlanCode | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [canceling, setCanceling] = useState(false);

  const handleSubscribe = async (planCode: SubscriptionPlanCode) => {
    setErrorMsg(null);
    setInfoMsg(null);
    if (!user) {
      const login = await signInWithGoogle();
      if (!login.ok) return;
    }

    setBusyPlan(planCode);
    try {
      const endpoint =
        paymentChannel === 'CINETPAY'
          ? '/api/v1/subscriptions/cinetpay/checkout'
          : '/api/v1/subscriptions/stripe/checkout';

      const res = await authFetch(endpoint, {
        method: 'POST',
        body: JSON.stringify({
          planCode,
          ...(paymentChannel === 'CINETPAY' && phoneInput.trim() ? { phone: phoneInput.trim() } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Impossible de démarrer la souscription.');
        setBusyPlan(null);
        return;
      }

      const redirectUrl = data.paymentUrl || data.checkoutUrl;
      if (redirectUrl) {
        window.location.href = redirectUrl;
        return;
      }
      setErrorMsg('URL de paiement introuvable dans la réponse serveur.');
    } catch {
      setErrorMsg('Erreur réseau lors de la connexion à la passerelle de paiement.');
    } finally {
      setBusyPlan(null);
    }
  };

  const handleCancel = async () => {
    setCanceling(true);
    setErrorMsg(null);
    const res = await cancelActiveSubscription();
    setCanceling(false);
    if (res.ok) {
      setInfoMsg('Votre abonnement a bien été résilié.');
    } else {
      setErrorMsg(res.error || 'Résiliation impossible.');
    }
  };

  const activeSub = subscriptions.find((s) => s.status === 'ACTIVE');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 page-transition-enter">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-10">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8EEF8] text-[#2A4DD0] text-xs font-semibold mb-3">
          <Crown className="w-3.5 h-3.5 text-[#E9A23B]" />
          Modèle Freemium · Abonnements Socialeg Pro uniquement
        </span>
        <h1 className="text-3xl sm:text-4xl font-semibold text-[#0D1627] mb-3">
          Tout le droit social ivoirien et vos outils RH réunis dans un seul abonnement
        </h1>
        <p className="text-sm sm:text-base text-[#474C5B] leading-relaxed">
          Le <strong>Code du travail</strong>, le <strong>Code de prévoyance sociale</strong> et l’essai de nos <strong>6 simulateurs RH</strong> restent accessibles à tous. Passez à <strong>Socialeg Pro</strong> pour débloquer l’intégralité des analyses doctrinales, revues PDF, modèles de contrats Word, textes spécialisés et exports officiels illimités.
        </p>
      </div>

      {/* Active Subscription Status Banner */}
      {user && hasProAccess && (
        <div className="max-w-3xl mx-auto mb-8 rounded-2xl border border-[#43946C]/30 bg-[#E9F5EE] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-[#43946C] shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-[#0D1627]">
                Votre accès Socialeg Pro est actif
                {user.subscriptionPlan ? ` (${user.subscriptionPlan})` : ' (Accès comité éditorial / admin)'}
              </div>
              <div className="text-xs text-[#2B6E4F] mt-0.5">
                {user.subscriptionEndsAt
                  ? `Valable jusqu’au ${new Date(user.subscriptionEndsAt).toLocaleDateString('fr-FR')}`
                  : 'Accès complet débloqué sur toute la bibliothèque et les exports PDF/Word.'}
              </div>
            </div>
          </div>
          {activeSub && (
            <button
              type="button"
              disabled={canceling}
              onClick={handleCancel}
              className="px-3.5 py-2 rounded-lg border border-[#B42318]/30 bg-white text-xs font-semibold text-[#B42318] hover:bg-[#FEF0EE] shrink-0"
            >
              {canceling ? 'Résiliation…' : 'Résilier mon abonnement'}
            </button>
          )}
        </div>
      )}

      {/* Payment Gateway Switcher (CinetPay CI vs Stripe International) */}
      <div className="max-w-2xl mx-auto mb-8 g-card p-4">
        <div className="text-xs font-semibold text-[#0D1627] mb-2.5 text-center">
          Choisissez votre moyen de paiement récurrent :
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setPaymentChannel('CINETPAY')}
            className={`p-3.5 rounded-xl border text-left transition flex items-start gap-3 ${
              paymentChannel === 'CINETPAY'
                ? 'border-[#2A4DD0] bg-white shadow-sm ring-2 ring-[#2A4DD0]/15'
                : 'border-[#E2E7F0] bg-white/70 hover:bg-white'
            }`}
          >
            <div className="p-2 rounded-lg bg-[#FEF6E7] text-[#B4690E]">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#0D1627]">CinetPay — Côte d’Ivoire (FCFA)</div>
              <div className="text-xs text-[#474C5B] mt-0.5">
                Orange Money, MTN MoMo, Wave, Moov Money &amp; cartes locales (XOF)
              </div>
              {!paymentGatewaysStatus.cinetpayConfigured && (
                <div className="text-[11px] text-[#B4690E] mt-1 font-medium">
                  Clés API CinetPay à renseigner en production
                </div>
              )}
            </div>
          </button>

          <button
            type="button"
            onClick={() => setPaymentChannel('STRIPE')}
            className={`p-3.5 rounded-xl border text-left transition flex items-start gap-3 ${
              paymentChannel === 'STRIPE'
                ? 'border-[#2A4DD0] bg-white shadow-sm ring-2 ring-[#2A4DD0]/15'
                : 'border-[#E2E7F0] bg-white/70 hover:bg-white'
            }`}
          >
            <div className="p-2 rounded-lg bg-[#E8EEF8] text-[#2A4DD0]">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#0D1627]">Stripe — International (€)</div>
              <div className="text-xs text-[#474C5B] mt-0.5">
                Visa, Mastercard, Apple Pay &amp; renouvellement automatique (EUR)
              </div>
              {!paymentGatewaysStatus.stripeConfigured && (
                <div className="text-[11px] text-[#B4690E] mt-1 font-medium">
                  Clés API Stripe à renseigner en production
                </div>
              )}
            </div>
          </button>
        </div>

        {paymentChannel === 'CINETPAY' && (
          <div className="mt-3 pt-3 border-t border-[#E2E7F0] flex flex-col sm:flex-row sm:items-center gap-2">
            <label className="text-xs font-medium text-[#474C5B] shrink-0">
              Numéro Mobile Money (optionnel) :
            </label>
            <input
              type="tel"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder="+225 07 XX XX XX XX"
              className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-[#E2E7F0] text-xs"
            />
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="max-w-3xl mx-auto mb-6 p-4 rounded-xl bg-[#FEF0EE] border border-[#B42318]/20 text-xs sm:text-sm text-[#B42318] flex items-start gap-2.5">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {infoMsg && (
        <div className="max-w-3xl mx-auto mb-6 p-4 rounded-xl bg-[#E9F5EE] border border-[#43946C]/20 text-xs sm:text-sm text-[#2B6E4F] flex items-center gap-2.5">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{infoMsg}</span>
        </div>
      )}

      {/* Plans Grid */}
      <div className="grid lg:grid-cols-3 gap-6 mb-12">
        {plans.map((plan) => {
          const isFeatured = plan.code === 'PRO_ANNUAL';
          const isBusy = busyPlan === plan.code;
          return (
            <div
              key={plan.code}
              className={`rounded-2xl p-6 flex flex-col justify-between border transition ${
                isFeatured
                  ? 'border-[#2A4DD0] bg-white shadow-lg ring-2 ring-[#2A4DD0]/15'
                  : 'border-[#E2E7F0] bg-white shadow-sm'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#2A4DD0]">
                    {plan.billingCycle === 'ANNUAL' ? 'Abonnement annuel' : 'Abonnement mensuel'}
                  </span>
                  {plan.badge && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary text-white text-[11px] font-semibold">
                      <Sparkles className="w-3 h-3 text-[#E9A23B]" />
                      {plan.badge}
                    </span>
                  )}
                </div>

                <h2 className="text-xl font-semibold text-[#0D1627] mb-1">{plan.name}</h2>
                <p className="text-xs text-[#474C5B] mb-5">{plan.tagline}</p>

                <div className="mb-6 pb-5 border-b border-[#E2E7F0]">
                  {paymentChannel === 'CINETPAY' ? (
                    <>
                      <div className="text-3xl font-bold text-[#0D1627] tabular-nums">
                        {plan.priceXof.toLocaleString('fr-FR')} <span className="text-base font-semibold">FCFA</span>
                      </div>
                      <div className="text-xs text-[#474C5B] mt-1">
                        {plan.billingCycle === 'ANNUAL' ? 'Facturé annuellement via CinetPay' : 'Facturé chaque mois via CinetPay'}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="text-3xl font-bold text-[#0D1627] tabular-nums">{plan.priceEurDisplay}</div>
                      <div className="text-xs text-[#474C5B] mt-1">
                        Renouvellement sécurisé par carte via Stripe
                      </div>
                    </>
                  )}
                </div>

                <ul className="space-y-2.5 mb-6 text-xs sm:text-sm text-[#111729]">
                  {plan.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#43946C] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={busyPlan !== null}
                onClick={() => handleSubscribe(plan.code)}
                className={`w-full py-3 px-4 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition disabled:opacity-60 ${
                  isFeatured
                    ? 'g-btn-primary'
                    : 'bg-[#E8EEF8] text-[#2A4DD0] hover:bg-[#D8E3F5]'
                }`}
              >
                {isBusy ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Redirection vers {paymentChannel === 'CINETPAY' ? 'CinetPay' : 'Stripe'}…</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4" />
                    <span>
                      S’abonner ({paymentChannel === 'CINETPAY' ? 'CinetPay' : 'Stripe'})
                    </span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Freemium vs Pro Comparison Table */}
      <div className="g-card-elevated border border-[#E2E7F0] p-6 sm:p-8">
        <h2 className="text-xl font-semibold text-[#0D1627] mb-5">
          Comparatif Gratuit (Freemium) vs Socialeg Pro
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-[#E2E7F0] text-xs uppercase tracking-wider text-[#474C5B]">
                <th className="py-3 pr-4">Ressources &amp; Fonctionnalités</th>
                <th className="py-3 px-4">Accès Gratuit</th>
                <th className="py-3 pl-4 text-[#2A4DD0]">Abonnement Socialeg Pro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBEEF5] text-xs sm:text-sm">
              <tr>
                <td className="py-3 pr-4 font-medium text-[#0D1627]">
                  Suite Outils métier &amp; 6 Simulateurs RH (Licenciement, Paie ITS 2024/CNPS, Congés, Actes, Audit)
                </td>
                <td className="py-3 px-4 text-[#2B6E4F] font-semibold">Simulations standard &amp; aperçu en ligne</td>
                <td className="py-3 pl-4 text-[#2A4DD0] font-semibold">Suite complète + Modèles Word/PDF &amp; fiches liées</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-[#0D1627]">
                  Code du travail (383 art.) &amp; Code de prévoyance sociale (179 art.)
                </td>
                <td className="py-3 px-4 text-[#2B6E4F] font-semibold">Accès libre intégral</td>
                <td className="py-3 pl-4 text-[#2B6E4F] font-semibold">Accès intégral + Exports PDF/Word</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-[#0D1627]">
                  Actualités juridiques, Glossaire A–Z, Normes OIT &amp; Dossiers
                </td>
                <td className="py-3 px-4 text-[#2B6E4F] font-semibold">Accès libre intégral</td>
                <td className="py-3 pl-4 text-[#2B6E4F] font-semibold">Accès libre intégral</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-[#0D1627]">
                  Lois, Ordonnances, Décrets &amp; Arrêtés (44 textes officiels)
                </td>
                <td className="py-3 px-4 text-[#474C5B]">10 textes complets + aperçu limité des suivants</td>
                <td className="py-3 pl-4 text-[#2A4DD0] font-semibold">Accès illimité aux 44 textes + PDF/Word</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-[#0D1627]">
                  Convention collective interprofessionnelle 1977 (106 articles)
                </td>
                <td className="py-3 px-4 text-[#474C5B]">15 premiers articles gratuits</td>
                <td className="py-3 pl-4 text-[#2A4DD0] font-semibold">Intégralité des 106 articles</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-[#0D1627]">
                  Fiches pratiques &amp; Modèles RH (98 ressources)
                </td>
                <td className="py-3 px-4 text-[#474C5B]">20 fiches complètes + aperçu limité</td>
                <td className="py-3 pl-4 text-[#2A4DD0] font-semibold">Intégralité des 98 fiches pratiques</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-[#0D1627]">
                  Analyses &amp; Doctrine d’experts
                </td>
                <td className="py-3 px-4 text-[#474C5B]">3 analyses gratuites + aperçu des dossiers Pro</td>
                <td className="py-3 pl-4 text-[#2A4DD0] font-semibold">Accès intégral à toute la doctrine</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-[#0D1627]">
                  Revues &amp; Magazines PDF
                </td>
                <td className="py-3 px-4 text-[#474C5B]">1 numéro découverte gratuit</td>
                <td className="py-3 pl-4 text-[#2A4DD0] font-semibold">Tous les numéros et archives PDF</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-[#0D1627]">
                  Exports officiels PDF &amp; Word (.docx)
                </td>
                <td className="py-3 px-4 text-[#474C5B]">Non inclus</td>
                <td className="py-3 pl-4 text-[#2A4DD0] font-semibold">Illimités sur tous les codes et textes</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-6 pt-4 border-t border-[#E2E7F0] flex flex-wrap items-center justify-between gap-3 text-xs text-[#474C5B]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#43946C]" />
            <span>Paiements chiffrés SSL · Aucune donnée bancaire stockée sur Socialeg.</span>
          </div>
          <Link to="/cgu" className="text-[#2A4DD0] hover:underline font-medium">
            Consulter les conditions d’abonnement (CGU)
          </Link>
        </div>
      </div>
    </div>
  );
}

export function PaymentReturnPage() {
  const [searchParams] = useSearchParams();
  const { authFetch, refreshSession } = useApp();
  const provider = searchParams.get('provider');
  const tx = searchParams.get('tx');
  const statusParam = searchParams.get('status');

  const [state, setState] = useState<'verifying' | 'success' | 'pending' | 'failed'>('verifying');
  const [message, setMessage] = useState('Vérification sécurisée de votre transaction auprès du prestataire…');

  useEffect(() => {
    let active = true;

    async function verify() {
      if (provider === 'stripe') {
        if (statusParam === 'success') {
          await refreshSession();
          if (active) {
            setState('success');
            setMessage(
              'Paiement Stripe confirmé. Votre abonnement Socialeg Pro est en cours d’activation sur votre compte.'
            );
          }
        } else {
          if (active) {
            setState('failed');
            setMessage('Le paiement Stripe a été annulé avant finalisation.');
          }
        }
        return;
      }

      if (provider === 'cinetpay' && tx) {
        try {
          const res = await authFetch('/api/v1/subscriptions/cinetpay/verify', {
            method: 'POST',
            body: JSON.stringify({ transactionId: tx }),
          });
          const data = await res.json();
          if (!active) return;
          if (res.ok && data.verified) {
            await refreshSession();
            setState('success');
            setMessage('Paiement CinetPay vérifié avec succès ! Votre abonnement Socialeg Pro est désormais actif.');
          } else if (data.status === 'PENDING') {
            setState('pending');
            setMessage(
              'Votre paiement Mobile Money est en cours de confirmation par l’opérateur. Actualisez dans quelques instants.'
            );
          } else {
            setState('failed');
            setMessage(data.error || 'La transaction CinetPay n’a pas pu être confirmée.');
          }
        } catch {
          if (active) {
            setState('failed');
            setMessage('Erreur réseau lors de la vérification CinetPay.');
          }
        }
        return;
      }

      if (active) {
        setState('pending');
        setMessage('Retour de paiement reçu. Consultez votre espace personnel pour vérifier le statut.');
      }
    }

    verify();
    return () => {
      active = false;
    };
  }, [provider, tx, statusParam, authFetch, refreshSession]);

  return (
    <div className="max-w-xl mx-auto px-4 py-16 page-transition-enter">
      <div className="g-card-elevated border border-[#E2E7F0] p-8 text-center">
        {state === 'verifying' && <Loader2 className="w-12 h-12 text-[#2A4DD0] animate-spin mx-auto mb-4" />}
        {state === 'success' && <CheckCircle2 className="w-12 h-12 text-[#43946C] mx-auto mb-4" />}
        {(state === 'pending' || state === 'failed') && (
          <AlertCircle className="w-12 h-12 text-[#B4690E] mx-auto mb-4" />
        )}

        <h1 className="text-2xl font-semibold text-[#0D1627] mb-2">
          {state === 'verifying'
            ? 'Vérification du paiement…'
            : state === 'success'
              ? 'Bienvenue dans Socialeg Pro !'
              : state === 'pending'
                ? 'Confirmation en attente'
                : 'Paiement non finalisé'}
        </h1>
        <p className="text-sm text-[#474C5B] mb-6 leading-relaxed">{message}</p>

        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/analyses" className="g-btn-primary px-5 py-2.5 text-sm font-semibold no-underline">
            Explorer les analyses Pro
          </Link>
          <Link
            to="/espace-personnel"
            className="px-4 py-2.5 rounded-lg border border-[#E2E7F0] text-sm font-medium text-[#111729] no-underline hover:bg-[#F1F4F9]"
          >
            Mon espace personnel
          </Link>
        </div>
      </div>
    </div>
  );
}
