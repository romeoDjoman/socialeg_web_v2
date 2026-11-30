import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2, Mail } from 'lucide-react';
import { useApp } from '../context/AppContext';

function safeHttpsUrl(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

interface SocialItem {
  id: string;
  label: string;
  href: string;
  icon: React.ReactNode;
}

export function Footer() {
  const { siteSettings, expertsEnabled, toolsEnabled, subscriptionsEnabled, isAdminUser } = useApp();

  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const footerTagline =
    siteSettings.footer_tagline?.trim() ||
    'Droit du travail, prévoyance sociale et simulateurs RH en Côte d’Ivoire.';
  const newsletterTitle =
    siteSettings.newsletter_title?.trim() || 'Newsletter droit social';
  const newsletterSubtitle =
    siteSettings.newsletter_subtitle?.trim() ||
    'Décrets, barèmes CNPS et nouveaux outils RH chaque semaine.';

  const socialLinks = useMemo<SocialItem[]>(() => {
    const candidates: Array<{ id: string; label: string; raw?: string; icon: React.ReactNode }> = [
      {
        id: 'linkedin',
        label: 'Suivre Socialeg sur LinkedIn',
        raw: siteSettings.social_linkedin_url ?? 'https://www.linkedin.com',
        icon: (
          <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
            <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
          </svg>
        ),
      },
      {
        id: 'facebook',
        label: 'Suivre Socialeg sur Facebook',
        raw: siteSettings.social_facebook_url ?? 'https://www.facebook.com',
        icon: (
          <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
            <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z" />
          </svg>
        ),
      },
      {
        id: 'x',
        label: 'Suivre Socialeg sur X',
        raw: siteSettings.social_x_url ?? 'https://x.com',
        icon: (
          <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        ),
      },
      {
        id: 'youtube',
        label: 'Suivre Socialeg sur YouTube',
        raw: siteSettings.social_youtube_url ?? 'https://www.youtube.com',
        icon: (
          <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
            <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814ZM9.545 15.568V8.432L15.818 12l-6.273 3.568Z" />
          </svg>
        ),
      },
      {
        id: 'whatsapp',
        label: 'Rejoindre Socialeg sur WhatsApp',
        raw: siteSettings.social_whatsapp_url ?? 'https://whatsapp.com',
        icon: (
          <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
            <path d="M12.031 2C6.505 2 2.01 6.495 2.01 12.02c0 1.766.462 3.49 1.339 5.01L2 22l5.095-1.336a9.97 9.97 0 0 0 4.936 1.298h.004c5.524 0 10.02-4.496 10.02-10.022A9.96 9.96 0 0 0 19.124 4.93 9.95 9.95 0 0 0 12.031 2Zm5.844 14.23c-.246.693-1.43 1.326-1.995 1.41-.51.077-1.17.109-1.889-.12a17.2 17.2 0 0 1-1.71-.632c-3.01-1.299-4.974-4.331-5.125-4.532-.15-.2-1.224-1.629-1.224-3.107 0-1.479.774-2.205 1.049-2.505.275-.3.6-.375.8-.375.2 0 .4.002.575.011.184.009.431-.07.674.514.25.6.85 2.075.925 2.225.075.15.125.325.025.525-.1.2-.15.325-.3.5-.15.175-.316.39-.45.525-.15.15-.306.312-.131.612.175.3.778 1.284 1.671 2.08 1.148 1.024 2.116 1.341 2.416 1.491.3.15.475.125.65-.075.175-.2.75-.875.95-1.175.2-.3.4-.25.675-.15.275.1 1.749.825 2.049.975.3.15.5.225.575.35.075.125.075.725-.171 1.418Z" />
          </svg>
        ),
      },
    ];

    return candidates
      .map((item) => {
        const href = safeHttpsUrl(item.raw);
        return href ? { id: item.id, label: item.label, href, icon: item.icon } : null;
      })
      .filter((item): item is SocialItem => Boolean(item));
  }, [
    siteSettings.social_linkedin_url,
    siteSettings.social_facebook_url,
    siteSettings.social_x_url,
    siteSettings.social_youtube_url,
    siteSettings.social_whatsapp_url,
  ]);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned) {
      setStatus('error');
      setFeedback('Veuillez saisir votre adresse e-mail.');
      return;
    }

    setSubmitting(true);
    setStatus('idle');
    setFeedback('');

    try {
      const res = await fetch('/api/v1/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleaned, source: 'footer' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus('error');
        setFeedback(data.error || 'Inscription impossible pour le moment.');
      } else {
        setStatus('success');
        setFeedback(data.message || 'Inscription confirmée. Merci !');
        setEmail('');
      }
    } catch {
      setStatus('error');
      setFeedback('Erreur réseau. Veuillez réessayer.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-surface-secondary border-t border-border-subtle text-foreground mt-16 no-print">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
        {/* Compact Newsletter Strip */}
        <div className="py-7 border-b border-border-subtle flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="max-w-lg">
            <h2 className="font-serif text-lg sm:text-xl font-semibold text-foreground">
              {newsletterTitle}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              {newsletterSubtitle}
            </p>
          </div>

          <div className="w-full lg:w-auto lg:min-w-[420px]">
            <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-2.5" noValidate>
              <label htmlFor="footer-newsletter-email" className="sr-only">
                Votre adresse e-mail professionnelle
              </label>
              <div className="relative flex-1">
                <Mail
                  className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="footer-newsletter-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status !== 'idle') setStatus('idle');
                  }}
                  placeholder="nom@entreprise.ci"
                  className="w-full h-10 pl-10 pr-3.5 rounded-lg border border-border bg-surface text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-brand-blue"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="g-btn-primary h-10 px-5 text-sm font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                <span>{submitting ? 'Envoi…' : 'S’inscrire'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>

            {status === 'success' && (
              <p role="status" className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-status-success">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{feedback}</span>
              </p>
            )}
            {status === 'error' && (
              <p role="alert" className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-status-danger">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{feedback}</span>
              </p>
            )}
          </div>
        </div>

        {/* Streamlined Navigation & Social Links */}
        <div className="py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 border-b border-border-subtle">
          <div className="lg:col-span-4">
            <Link to="/" className="inline-flex items-center gap-2.5 hover:no-underline">
              <span className="w-10 h-10 rounded-lg overflow-hidden bg-primary border border-border-subtle shrink-0 inline-flex items-center justify-center">
                <img
                  src="/images/socialeg-logo-scl.jpg"
                  alt="Logo Socialeg"
                  className="w-full h-full object-cover scale-[1.34]"
                />
              </span>
              <span className="font-sans text-2xl font-bold tracking-tight text-primary">
                socialeg<span className="text-brand-blue">.</span>
              </span>
            </Link>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mt-2.5 max-w-xs">
              {footerTagline}
            </p>

            {socialLinks.length > 0 && (
              <div className="mt-4 flex items-center gap-2" aria-label="Réseaux sociaux Socialeg">
                {socialLinks.map((social) => (
                  <a
                    key={social.id}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    title={social.label}
                    className="w-10 h-10 rounded-lg border border-border-subtle bg-surface text-muted-foreground hover:text-brand-blue hover:border-brand-blue/40 inline-flex items-center justify-center transition-colors"
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-foreground mb-3">Corpus</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link to="/codes/code-du-travail" className="hover:text-brand-blue hover:underline">
                  Code du travail
                </Link>
              </li>
              <li>
                <Link to="/codes/code-de-prevoyance-sociale" className="hover:text-brand-blue hover:underline">
                  Prévoyance sociale
                </Link>
              </li>
              <li>
                <Link to="/lois-reglements" className="hover:text-brand-blue hover:underline">
                  Lois &amp; règlements
                </Link>
              </li>
              <li>
                <Link to="/jurisprudence" className="hover:text-brand-blue hover:underline">
                  Jurisprudence
                </Link>
              </li>
              <li>
                <Link to="/conventions-collectives" className="hover:text-brand-blue hover:underline">
                  Conventions &amp; OIT
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-foreground mb-3">Outils &amp; Ressources</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {toolsEnabled && (
                <li>
                  <Link to="/outils" className="hover:text-brand-blue hover:underline">
                    Simulateurs RH
                  </Link>
                </li>
              )}
              <li>
                <Link to="/revues" className="hover:text-brand-blue hover:underline">
                  Revues PDF
                </Link>
              </li>
              <li>
                <Link to="/modeles" className="hover:text-brand-blue hover:underline">
                  Modèles RH
                </Link>
              </li>
              <li>
                <Link to="/fiches-pratiques" className="hover:text-brand-blue hover:underline">
                  Fiches pratiques
                </Link>
              </li>
              {subscriptionsEnabled && (
                <li>
                  <Link to="/abonnements" className="hover:text-brand-blue hover:underline">
                    Socialeg Pro
                  </Link>
                </li>
              )}
              {expertsEnabled && (
                <li>
                  <Link to="/experts" className="hover:text-brand-blue hover:underline">
                    Experts
                  </Link>
                </li>
              )}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-foreground mb-3">Socialeg</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link to="/a-propos" className="hover:text-brand-blue hover:underline">
                  À propos
                </Link>
              </li>
              <li>
                <Link to="/methodologie" className="hover:text-brand-blue hover:underline">
                  Méthodologie
                </Link>
              </li>
              <li>
                <Link to="/glossaire" className="hover:text-brand-blue hover:underline">
                  Glossaire
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-brand-blue hover:underline">
                  Contact
                </Link>
              </li>
              {isAdminUser && (
                <li>
                  <Link to="/administration" className="hover:text-brand-blue hover:underline">
                    Administration
                  </Link>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Clean Single-Line Legal Bar */}
        <div className="py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-muted-foreground">
          <p className="whitespace-nowrap">
            © {new Date().getFullYear()} Socialeg · Droit social ivoirien (JORCI faisant foi)
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
            <Link to="/confidentialite" className="hover:text-brand-blue hover:underline whitespace-nowrap">
              Confidentialité
            </Link>
            <Link to="/cgu" className="hover:text-brand-blue hover:underline whitespace-nowrap">
              CGU
            </Link>
            <Link to="/methodologie#accessibilite" className="hover:text-brand-blue hover:underline whitespace-nowrap">
              Accessibilité
            </Link>
            <Link to="/contact" className="hover:text-brand-blue hover:underline whitespace-nowrap">
              Signaler une erreur
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
