/** Client side label helpers (no dictionaries are bundled; the page passes one language). */
import type { UiKey } from '../../i18n/ja.ts';

export type StudioKey = Extract<UiKey, `studio.${string}`>;
export type StudioLabels = Readonly<Partial<Record<StudioKey, string>>>;

export function lab(l: StudioLabels, key: StudioKey, vars: Record<string, string | number> = {}): string {
  return (l[key] ?? key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? `{${k}}`));
}
