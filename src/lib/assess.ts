import type { Assessment } from '../content/schema.ts';
import { type Lang, type UiKey, t } from '../i18n/utils.ts';

const KEYS: Record<Assessment, UiKey> = {
  equal: 'assess.equal',
  'sente-slightly-better': 'assess.sente-slightly-better',
  'sente-better': 'assess.sente-better',
  'sente-winning': 'assess.sente-winning',
  'gote-slightly-better': 'assess.gote-slightly-better',
  'gote-better': 'assess.gote-better',
  'gote-winning': 'assess.gote-winning',
  unclear: 'assess.unclear',
};

export const assessLabel = (lang: Lang, a: Assessment): string => t(lang, KEYS[a]);
