/** Server side: the studio island's UI strings for one language (raw templates). */
import { ja } from './ja.ts';
import { type Lang, t } from './utils.ts';
import type { StudioKey, StudioLabels } from '../components/studio/labels.ts';

const isStudioKey = (k: string): k is StudioKey => k.startsWith('studio.');
const KEYS: StudioKey[] = Object.keys(ja).filter(isStudioKey);

export function studioLabels(lang: Lang): StudioLabels {
  const out: Partial<Record<StudioKey, string>> = {};
  for (const k of KEYS) out[k] = t(lang, k, {});
  return out;
}
