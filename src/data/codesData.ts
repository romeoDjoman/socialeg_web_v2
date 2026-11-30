import type { LegalCode } from '../types/legal';
import codesJson from './corpus/codes.json' with { type: 'json' };

export const LEGAL_CODES: LegalCode[] = codesJson as unknown as LegalCode[];
