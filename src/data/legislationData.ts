import type { LegalDocument } from '../types/legal';
import legislationJson from './corpus/legislation.json' with { type: 'json' };

export const LEGAL_DOCUMENTS: LegalDocument[] = legislationJson as unknown as LegalDocument[];
