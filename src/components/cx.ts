/**
 * Join class names, skipping falsy parts. Use this instead of template literals with
 * conditional parts: prettier-plugin-tailwindcss trims the leading space of strings inside
 * `className={`…`}` templates (`' is-on'` → `'is-on'`), which silently glues class names.
 */
export function cx(...parts: readonly (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}
