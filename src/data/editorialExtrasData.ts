import type {
  EditorialCategory,
  LegalAnalysis,
  LegalExpert,
  LegalMagazine,
  NewsArticle,
} from '../types/legal';
import categoriesJson from './corpus/categories.json' with { type: 'json' };
import expertsJson from './corpus/experts.json' with { type: 'json' };
import analysesJson from './corpus/analyses.json' with { type: 'json' };
import magazinesJson from './corpus/magazines.json' with { type: 'json' };
import realNewsJson from './corpus/realNews.json' with { type: 'json' };

export const EDITORIAL_CATEGORIES: EditorialCategory[] =
  categoriesJson as unknown as EditorialCategory[];

export const LEGAL_EXPERTS: LegalExpert[] =
  expertsJson as unknown as LegalExpert[];

export const LEGAL_ANALYSES: LegalAnalysis[] =
  analysesJson as unknown as LegalAnalysis[];

export const LEGAL_MAGAZINES: LegalMagazine[] =
  magazinesJson as unknown as LegalMagazine[];

export const REAL_NEWS_ARTICLES: NewsArticle[] =
  realNewsJson as unknown as NewsArticle[];
