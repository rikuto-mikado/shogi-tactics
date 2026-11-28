import { en } from './en.ts';
import { type UiKey, ja } from './ja.ts';

export const LOCALES = ['ja', 'en'] as const;
export type Lang = (typeof LOCALES)[number];

export const isLang = (s: string | undefined): s is Lang => s === 'ja' || s === 'en';

const dict: Record<Lang, Record<UiKey, string>> = { ja, en };

export function t(lang: Lang, key: UiKey, vars: Record<string, string | number> = {}): string {
  return dict[lang][key].replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? `{${k}}`));
}

export const otherLang = (lang: Lang): Lang => (lang === 'ja' ? 'en' : 'ja');

export function useT(lang: Lang) {
  return (key: UiKey, vars?: Record<string, string | number>) => t(lang, key, vars);
}

export type { UiKey };
