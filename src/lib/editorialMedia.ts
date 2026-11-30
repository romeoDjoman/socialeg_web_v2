import codeTravailImg from '../assets/images/corpus_code_travail_1796001303211.jpg';
import prevoyanceImg from '../assets/images/corpus_prevoyance_sociale_1796001302444.jpg';
import loisReglementsImg from '../assets/images/corpus_lois_reglements_1796001303583.jpg';
import jurisprudenceImg from '../assets/images/corpus_jurisprudence_1796001304638.jpg';
import conventionsImg from '../assets/images/corpus_conventions_1796001306140.jpg';
import normesIntlImg from '../assets/images/corpus_normes_intl_1796001306325.jpg';

export const EDITORIAL_MEDIA = {
  codeTravail: codeTravailImg,
  prevoyanceSociale: prevoyanceImg,
  loisReglements: loisReglementsImg,
  jurisprudence: jurisprudenceImg,
  conventions: conventionsImg,
  normesInternationales: normesIntlImg,
} as const;

export function getNewsEditorialImage(category?: string, index = 0): string {
  const key = (category || '').toUpperCase();
  if (key.includes('PROTECTION') || key.includes('PREVOYANCE') || key.includes('CNPS') || key.includes('CMU')) {
    return EDITORIAL_MEDIA.prevoyanceSociale;
  }
  if (key.includes('JURISPRUDENCE') || key.includes('CONTENTIEUX')) {
    return EDITORIAL_MEDIA.jurisprudence;
  }
  if (key.includes('INTERNATIONAL') || key.includes('OIT')) {
    return EDITORIAL_MEDIA.normesInternationales;
  }
  if (key.includes('CONVENTION') || key.includes('DIALOGUE') || key.includes('SYNDIC')) {
    return EDITORIAL_MEDIA.conventions;
  }
  if (key.includes('PUBLICATION') || key.includes('DECRET') || key.includes('LOI')) {
    return EDITORIAL_MEDIA.loisReglements;
  }
  const pool = [
    EDITORIAL_MEDIA.codeTravail,
    EDITORIAL_MEDIA.prevoyanceSociale,
    EDITORIAL_MEDIA.conventions,
    EDITORIAL_MEDIA.loisReglements,
    EDITORIAL_MEDIA.jurisprudence,
    EDITORIAL_MEDIA.normesInternationales,
  ];
  return pool[index % pool.length];
}
