import { isSafeMediaUrl } from '../data/cmsDefaults';

export const EDITORIAL_MEDIA = {
  // Corpus juridiques
  codeTravail: '/images/socialeg/corpus/socialeg-code-du-travail.jpeg',
  prevoyanceSociale: '/images/socialeg/corpus/socialeg-code-prevoyance-sociale.jpeg',
  loisReglements: '/images/socialeg/corpus/socialeg-lois-reglements.jpeg',
  jurisprudence: '/images/socialeg/corpus/socialeg-jurisprudence-sociale.jpeg',
  conventions: '/images/socialeg/corpus/socialeg-conventions-collectives.jpeg',
  normesInternationales: '/images/socialeg/corpus/socialeg-normes-internationales.jpeg',

  // Outils RH
  outilsSimulateur: '/images/socialeg/outils-rh/socialeg-suite-rh.jpeg',
  outilsAudit: '/images/socialeg/outils-rh/socialeg-outil-conformite.jpeg',
  outilLicenciement: '/images/socialeg/outils-rh/socialeg-outil-licenciement.jpeg',
  outilPaieCnps: '/images/socialeg/outils-rh/socialeg-outil-paie-cnps.jpeg',
  outilCongesAnciennete: '/images/socialeg/outils-rh/socialeg-outil-conges-anciennete.jpeg',
  outilContrats: '/images/socialeg/outils-rh/socialeg-outil-contrats.jpeg',
  outilConformite: '/images/socialeg/outils-rh/socialeg-outil-conformite.jpeg',
  outilPreavisDelais: '/images/socialeg/outils-rh/socialeg-outil-preavis-delais.jpeg',

  // Ressources
  ressourcesRevues: '/images/socialeg/ressources/socialeg-ressources-revues.jpeg',
  ressourcesModeles: '/images/socialeg/ressources/socialeg-ressources-modeles.jpeg',
  ressourcesFichesPratiques: '/images/socialeg/ressources/socialeg-ressources-fiches-pratiques.jpeg',
  ressourcesDoctrine: '/images/socialeg/ressources/socialeg-ressources-doctrine.jpeg',

  // Actualités
  actualiteSociale: '/images/socialeg/actualites/socialeg-actualite-sociale.jpeg',
  actualiteAdministration: '/images/socialeg/actualites/socialeg-actualite-administration.jpeg',
  actualiteDroitTravailPme: '/images/socialeg/actualites/socialeg-actualite-droit-travail-pme.jpeg',
  actualiteEconomieEmploi: '/images/socialeg/actualites/socialeg-actualite-economie-emploi.jpeg',
  actualiteSyndicats: '/images/socialeg/actualites/socialeg-actualite-syndicats.jpeg',

  // Couvertures & Institutionnel
  couvertureCodeTravail: '/images/socialeg/couvertures/socialeg-code-du-travail.jpeg',
  couverturePrevoyance: '/images/socialeg/couvertures/socialeg-code-prevoyance-sociale.jpeg',
  couvertureRevue: '/images/socialeg/couvertures/socialeg-couverture-revue-juridique.jpeg',
  abidjanSkyline: '/images/socialeg/institutionnel/socialeg-abidjan-skyline.jpeg',
  avocatsConseil: '/images/socialeg/institutionnel/socialeg-avocats-conseil.jpeg',
  cabinetJuridique: '/images/socialeg/institutionnel/socialeg-cabinet-juridique.jpeg',
  institutionnel: '/images/socialeg/institutionnel/socialeg-institutionnel.jpeg',
  proEquipe: '/images/socialeg/institutionnel/socialeg-pro-equipe.jpeg',
} as const;

export type EditorialMediaKey = keyof typeof EDITORIAL_MEDIA;
export type EditorialMediaMap = Record<EditorialMediaKey, string>;

export function resolveEditorialMedia(siteSettings?: Record<string, string>): EditorialMediaMap {
  const s = siteSettings || {};
  return {
    ...EDITORIAL_MEDIA,
    codeTravail: isSafeMediaUrl(s.media_code_travail) || EDITORIAL_MEDIA.codeTravail,
    prevoyanceSociale: isSafeMediaUrl(s.media_prevoyance_sociale) || EDITORIAL_MEDIA.prevoyanceSociale,
    loisReglements: isSafeMediaUrl(s.media_lois_reglements) || EDITORIAL_MEDIA.loisReglements,
    jurisprudence: isSafeMediaUrl(s.media_jurisprudence) || EDITORIAL_MEDIA.jurisprudence,
    conventions: isSafeMediaUrl(s.media_conventions) || EDITORIAL_MEDIA.conventions,
    normesInternationales:
      isSafeMediaUrl(s.media_normes_internationales) || EDITORIAL_MEDIA.normesInternationales,
    outilsSimulateur: isSafeMediaUrl(s.media_outils_simulateur) || EDITORIAL_MEDIA.outilsSimulateur,
    outilsAudit: isSafeMediaUrl(s.media_outils_audit) || EDITORIAL_MEDIA.outilsAudit,
  };
}

export function getNewsEditorialImage(
  category?: string,
  index = 0,
  media: EditorialMediaMap = EDITORIAL_MEDIA
): string {
  const key = (category || '').toUpperCase();
  if (key.includes('PUBLICATION') || key.includes('ADMIN') || key.includes('DECRET') || key.includes('LOI') || key.includes('REFORME')) {
    return media.actualiteAdministration;
  }
  if (key.includes('CONVENTION') || key.includes('DIALOGUE') || key.includes('SYNDIC')) {
    return media.actualiteSyndicats;
  }
  if (key.includes('DROIT_DU_TRAVAIL') || key.includes('TRAVAIL') || key.includes('PME')) {
    return media.actualiteDroitTravailPme;
  }
  if (key.includes('PROTECTION') || key.includes('PREVOYANCE') || key.includes('CNPS') || key.includes('CMU') || key.includes('EMPLOI') || key.includes('ECONOMIE')) {
    return media.actualiteEconomieEmploi;
  }
  if (key.includes('JURISPRUDENCE') || key.includes('CONTENTIEUX')) {
    return media.jurisprudence;
  }
  if (key.includes('INTERNATIONAL') || key.includes('OIT')) {
    return media.normesInternationales;
  }
  const pool = [
    media.actualiteSociale,
    media.actualiteAdministration,
    media.actualiteDroitTravailPme,
    media.actualiteEconomieEmploi,
    media.actualiteSyndicats,
  ];
  return pool[index % pool.length];
}
