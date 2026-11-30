import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Mail,
  Phone,
  Search,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { LegalExpert } from '../types/legal';

export function ExpertsPage() {
  const { user, experts, appointments, createAppointment, cancelAppointment, signInWithGoogle } = useApp();
  const [search, setSearch] = useState('');
  const [specialityFilter, setSpecialityFilter] = useState('ALL');
  const [activeTab, setActiveTab] = useState<'directory' | 'appointments'>('directory');

  const [bookingExpert, setBookingExpert] = useState<LegalExpert | null>(null);
  const [requesterName, setRequesterName] = useState(user?.name || '');
  const [requesterEmail, setRequesterEmail] = useState(user?.email || '');
  const [requesterPhone, setRequesterPhone] = useState(user?.phone || '');
  const [preferredDate, setPreferredDate] = useState(() => {
    const d = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 10);
  });
  const [subject, setSubject] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const specialities = useMemo(() => {
    const set = new Set(experts.map((e) => e.speciality));
    return Array.from(set);
  }, [experts]);

  const filteredExperts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return experts.filter((e) => {
      if (specialityFilter !== 'ALL' && e.speciality !== specialityFilter) return false;
      if (!q) return true;
      return `${e.fullName} ${e.profession} ${e.speciality} ${e.bio} ${e.organization || ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [experts, search, specialityFilter]);

  const openBooking = (expert: LegalExpert) => {
    setBookingExpert(expert);
    setRequesterName(user?.name || '');
    setRequesterEmail(user?.email || '');
    setRequesterPhone(user?.phone || '');
    setSubject('');
    setNotes('');
    setFeedback(null);
  };

  const handleBookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingExpert) return;
    setSubmitting(true);
    setFeedback(null);
    const res = await createAppointment({
      expertId: bookingExpert.id,
      requesterName: requesterName.trim(),
      requesterEmail: requesterEmail.trim(),
      requesterPhone: requesterPhone.trim() || undefined,
      preferredDate,
      subject: subject.trim(),
      notes: notes.trim() || undefined,
    });
    setSubmitting(false);
    if (res.ok) {
      setFeedback({
        type: 'ok',
        text: `Votre demande de rendez-vous avec ${bookingExpert.fullName} a bien été enregistrée.`,
      });
      setTimeout(() => {
        setBookingExpert(null);
        setActiveTab('appointments');
      }, 1200);
    } else {
      setFeedback({ type: 'err', text: res.error || 'Impossible de réserver ce rendez-vous.' });
    }
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case 'CONFIRME':
        return 'bg-[#E9F5EE] text-[#2B6E4F]';
      case 'TERMINE':
        return 'bg-[#E8EEF8] text-[#2A4DD0]';
      case 'ANNULE':
        return 'bg-[#FEF0EE] text-[#B42318]';
      default:
        return 'bg-[#FEF6E7] text-[#B4690E]';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-transition-enter">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2A4DD0] mb-2">
            <UserCheck className="w-3.5 h-3.5" />
            Accompagnement juridique &amp; RH
          </span>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#0D1627]">
            Annuaire d’experts &amp; Prise de rendez-vous
          </h1>
          <p className="text-sm text-[#474C5B] mt-1.5 max-w-2xl">
            Échangez avec des avocats spécialisés en droit social, consultants CNPS/paie et juristes praticiens en République de Côte d’Ivoire.
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-[#F1F4F9] p-1 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('directory')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
              activeTab === 'directory' ? 'bg-white text-[#0D1627] shadow-xs' : 'text-[#474C5B]'
            }`}
          >
            Annuaire ({experts.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('appointments')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
              activeTab === 'appointments' ? 'bg-white text-[#0D1627] shadow-xs' : 'text-[#474C5B]'
            }`}
          >
            Mes rendez-vous ({appointments.length})
          </button>
        </div>
      </div>

      {activeTab === 'directory' ? (
        <>
          <div className="g-card p-4 mb-6 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#474C5B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher un expert, un cabinet ou une spécialité..."
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-[#E2E7F0] text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSpecialityFilter('ALL')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                  specialityFilter === 'ALL' ? 'bg-[#0D1627] text-white' : 'bg-white text-[#474C5B]'
                }`}
              >
                Toutes spécialités
              </button>
              {specialities.map((spec) => (
                <button
                  key={spec}
                  type="button"
                  onClick={() => setSpecialityFilter(spec)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                    specialityFilter === spec ? 'bg-[#0D1627] text-white' : 'bg-white text-[#474C5B]'
                  }`}
                >
                  {spec}
                </button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {filteredExperts.map((expert) => (
              <div
                key={expert.id}
                className="g-card-elevated p-6 border border-[#E2E7F0] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-14 h-14 rounded-2xl bg-[#0D1627] text-white flex items-center justify-center font-semibold text-lg shrink-0">
                      {expert.fullName
                        .split(' ')
                        .map((s) => s[0])
                        .slice(0, 2)
                        .join('')}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="text-lg font-semibold text-[#0D1627]">{expert.fullName}</h2>
                      <p className="text-sm font-medium text-[#2A4DD0]">{expert.profession}</p>
                      <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-[#474C5B]">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#F1F4F9] font-medium text-[#111729]">
                          <Briefcase className="w-3 h-3" />
                          {expert.speciality}
                        </span>
                        {expert.organization && <span>{expert.organization}</span>}
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-[#474C5B] leading-relaxed mb-4">{expert.bio}</p>

                  <div className="space-y-1.5 text-xs text-[#474C5B] mb-5">
                    {expert.availability && (
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-[#43946C]" />
                        <span>Disponibilité : {expert.availability}</span>
                      </div>
                    )}
                    {expert.email && (
                      <div className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 text-[#2A4DD0]" />
                        <span>{expert.email}</span>
                      </div>
                    )}
                    {expert.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-[#2A4DD0]" />
                        <span>{expert.phone}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E2E7F0] flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => openBooking(expert)}
                    className="g-btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold"
                  >
                    <Calendar className="w-4 h-4" />
                    Prendre rendez-vous
                  </button>
                  <Link to="/analyses" className="text-xs font-medium text-[#2A4DD0] hover:underline">
                    Voir ses publications
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="g-card-elevated p-6 border border-[#E2E7F0]">
          {!user ? (
            <div className="text-center py-8">
              <p className="text-sm text-[#474C5B] mb-4">
                Connectez-vous pour consulter et suivre vos demandes de rendez-vous avec nos experts.
              </p>
              <button
                type="button"
                onClick={() => signInWithGoogle()}
                className="g-btn-primary px-5 py-2.5 text-sm font-semibold"
              >
                Se connecter avec Google
              </button>
            </div>
          ) : appointments.length === 0 ? (
            <div className="text-center py-10">
              <Calendar className="w-10 h-10 text-[#94A3B8] mx-auto mb-3" />
              <p className="text-sm font-medium text-[#0D1627] mb-1">Aucun rendez-vous programmé</p>
              <p className="text-xs text-[#474C5B] mb-4">
                Sélectionnez un expert dans l’annuaire pour soumettre votre demande de consultation.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('directory')}
                className="g-btn-tonal px-4 py-2 text-xs font-semibold"
              >
                Parcourir l’annuaire
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E2E7F0]">
              {appointments.map((rdv) => (
                <div key={rdv.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-semibold text-sm text-[#0D1627]">{rdv.subject}</span>
                      <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${statusBadge(rdv.status)}`}>
                        {rdv.status}
                      </span>
                    </div>
                    <div className="text-xs text-[#474C5B]">
                      Expert : <strong>{rdv.expertName || rdv.expertId}</strong> · Date souhaitée :{' '}
                      <strong>{rdv.preferredDate}</strong>
                    </div>
                    {rdv.notes && <p className="text-xs text-[#474C5B] mt-1">{rdv.notes}</p>}
                  </div>
                  {rdv.status === 'EN_ATTENTE' && (
                    <button
                      type="button"
                      onClick={() => cancelAppointment(rdv.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E2E7F0] text-xs font-medium text-[#B42318] hover:bg-[#FEF0EE] self-start sm:self-center"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Annuler
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Booking Modal */}
      {bookingExpert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 modal-backdrop-enter"
          onClick={() => setBookingExpert(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl modal-sheet-enter max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h3 className="text-lg font-semibold text-[#0D1627]">
                  Prendre rendez-vous — {bookingExpert.fullName}
                </h3>
                <p className="text-xs text-[#474C5B]">{bookingExpert.profession}</p>
              </div>
              <button
                type="button"
                onClick={() => setBookingExpert(null)}
                className="p-1 rounded-lg hover:bg-[#F1F4F9]"
                aria-label="Fermer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!user ? (
              <div className="p-4 rounded-xl bg-[#F1F4F9] text-center">
                <p className="text-sm text-[#474C5B] mb-4">
                  Connectez-vous à votre compte Socialeg pour réserver un créneau et suivre la confirmation.
                </p>
                <button
                  type="button"
                  onClick={() => signInWithGoogle()}
                  className="g-btn-primary px-5 py-2.5 text-sm font-semibold"
                >
                  Se connecter avec Google
                </button>
              </div>
            ) : (
              <form onSubmit={handleBookSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#111729] mb-1">Nom complet *</label>
                    <input
                      type="text"
                      required
                      value={requesterName}
                      onChange={(e) => setRequesterName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#E2E7F0] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#111729] mb-1">Téléphone (CI)</label>
                    <input
                      type="tel"
                      value={requesterPhone}
                      onChange={(e) => setRequesterPhone(e.target.value)}
                      placeholder="+225 07 XX XX XX XX"
                      className="w-full px-3 py-2 rounded-lg border border-[#E2E7F0] text-sm"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#111729] mb-1">Adresse e-mail *</label>
                    <input
                      type="email"
                      required
                      value={requesterEmail}
                      onChange={(e) => setRequesterEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#E2E7F0] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#111729] mb-1">Date souhaitée *</label>
                    <input
                      type="date"
                      required
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#E2E7F0] text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#111729] mb-1">Objet de la consultation *</label>
                  <input
                    type="text"
                    required
                    minLength={4}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Ex: Audit conformité CDD / Procédure de licenciement économique"
                    className="w-full px-3 py-2 rounded-lg border border-[#E2E7F0] text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#111729] mb-1">Contexte &amp; précisions</label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Décrivez brièvement votre situation ou les questions à aborder..."
                    className="w-full px-3 py-2 rounded-lg border border-[#E2E7F0] text-sm"
                  />
                </div>

                {feedback && (
                  <div
                    className={`p-3 rounded-lg text-xs font-medium flex items-center gap-2 ${
                      feedback.type === 'ok'
                        ? 'bg-[#E9F5EE] text-[#2B6E4F]'
                        : 'bg-[#FEF0EE] text-[#B42318]'
                    }`}
                  >
                    {feedback.type === 'ok' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                    <span>{feedback.text}</span>
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setBookingExpert(null)}
                    className="px-4 py-2 rounded-lg border border-[#E2E7F0] text-xs font-medium text-[#474C5B]"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="g-btn-primary px-5 py-2 text-xs font-semibold disabled:opacity-60"
                  >
                    {submitting ? 'Enregistrement…' : 'Confirmer la demande'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
