/**
 * Client side of the header search: a WAI-ARIA combobox. Suggestions are entry names
 * ranked by `rankNames` (so the entry named by the query comes first), then Pagefind
 * full-text hits. Both sources load on the first focus or keystroke; Pagefind
 * (`/pagefind/pagefind.js`, generated after `astro build`) picks the index for <html lang>.
 */
import { type NameRow, rankNames } from '../../lib/search-names.ts';

const PAGEFIND_URL = '/pagefind/pagefind.js';
const MAX_RESULTS = 6;

interface Hit {
  readonly url: string;
  readonly title: string;
}
interface PagefindResult {
  data(): Promise<unknown>;
}
interface Pagefind {
  search(q: string): Promise<{ results: PagefindResult[] } | null>;
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const isPagefind = (m: unknown): m is Pagefind => isRecord(m) && typeof m['search'] === 'function';
export const isNameRow = (v: unknown): v is NameRow =>
  isRecord(v) &&
  typeof v['id'] === 'string' &&
  typeof v['c'] === 'string' &&
  typeof v['t'] === 'string' &&
  typeof v['u'] === 'string' &&
  typeof v['top'] === 'boolean' &&
  Array.isArray(v['k']) &&
  v['k'].every((x) => typeof x === 'string');

/** Pagefind reports the built file (`/en/tesuji/tarefu.html`); link the clean URL. */
const cleanUrl = (u: string): string => u.replace(/(?:\/index)?\.html$/, '') || '/';

function toHit(d: unknown): Hit | null {
  if (!isRecord(d) || typeof d['url'] !== 'string') return null;
  const meta = d['meta'];
  const title = isRecord(meta) && typeof meta['title'] === 'string' ? meta['title'] : d['url'];
  return { url: cleanUrl(d['url']), title };
}

let pagefind: Promise<Pagefind | null> | null = null;
const loadPagefind = (): Promise<Pagefind | null> =>
  (pagefind ??= import(/* @vite-ignore */ PAGEFIND_URL).then(
    (m: unknown) => (isPagefind(m) ? m : null),
    () => null,
  ));

const namesCache = new Map<string, Promise<NameRow[]>>();
/** The per-language entry list (also used by the saved panel). */
export function loadNames(url: string): Promise<NameRow[]> {
  let p = namesCache.get(url);
  if (!p) {
    p = fetch(url)
      .then((r) => (r.ok ? r.json() : []))
      .then((v: unknown) => (Array.isArray(v) ? v.filter(isNameRow) : []))
      .catch(() => []);
    namesCache.set(url, p);
  }
  return p;
}

async function fullText(q: string, skip: ReadonlySet<string>, n: number): Promise<Hit[]> {
  if (n <= 0) return [];
  const pf = await loadPagefind();
  const res = pf ? await pf.search(q) : null;
  if (!res) return [];
  const data = await Promise.all(res.results.slice(0, n + skip.size).map((r) => r.data()));
  return data
    .map(toHit)
    .filter((h): h is Hit => h !== null && !skip.has(h.url))
    .slice(0, n);
}

export function initSiteSearch(form: HTMLFormElement): void {
  const input = form.querySelector<HTMLInputElement>('input[role="combobox"]');
  const pop = form.querySelector<HTMLElement>('[data-pop]');
  const list = form.querySelector<HTMLUListElement>('[role="listbox"]');
  const none = form.querySelector<HTMLElement>('[data-none]');
  const all = form.querySelector<HTMLAnchorElement>('[data-all]');
  const live = form.querySelector<HTMLElement>('[data-live]');
  const namesUrl = form.dataset['names'] ?? '';
  if (!input || !pop || !list || !none || !all || !live) return;

  let hits: Hit[] = [];
  let active = -1;
  let seq = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const setActive = (i: number): void => {
    active = i;
    list.querySelectorAll('[role="option"]').forEach((el, j) => el.setAttribute('aria-selected', String(j === i)));
    if (i >= 0) input.setAttribute('aria-activedescendant', `site-q-opt-${i}`);
    else input.removeAttribute('aria-activedescendant');
  };
  const open = (on: boolean): void => {
    pop.hidden = !on;
    input.setAttribute('aria-expanded', String(on && hits.length > 0));
    if (!on) setActive(-1);
  };
  const go = (i: number): void => {
    const h = hits[i];
    if (h) window.location.assign(h.url);
  };

  const render = (q: string): void => {
    list.replaceChildren(
      ...hits.map((h, i) => {
        const li = document.createElement('li');
        li.id = `site-q-opt-${i}`;
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', 'false');
        li.className = 'site-search-option';
        li.textContent = h.title;
        li.addEventListener('mousedown', (e) => e.preventDefault()); // keep focus in the input
        li.addEventListener('click', () => go(i));
        return li;
      }),
    );
    none.hidden = hits.length > 0;
    all.href = `${form.action}?q=${encodeURIComponent(q)}`;
    live.textContent =
      hits.length > 0 ? (form.dataset['countTemplate'] ?? '').replace('{n}', String(hits.length)) : none.textContent;
    active = -1;
    open(true);
  };

  const run = async (): Promise<void> => {
    const q = input.value.trim();
    const mine = ++seq;
    if (q === '') {
      hits = [];
      open(false);
      return;
    }
    const named = rankNames(await loadNames(namesUrl), q, MAX_RESULTS).map((r) => ({ url: r.u, title: r.t }));
    const rest = await fullText(q, new Set(named.map((h) => h.url)), MAX_RESULTS - named.length);
    if (mine !== seq) return;
    hits = [...named, ...rest];
    render(q);
  };

  input.addEventListener(
    'focus',
    () => {
      void loadNames(namesUrl);
      void loadPagefind();
    },
    { once: true },
  );
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => void run(), 120);
  });
  input.addEventListener('keydown', (e) => {
    const n = hits.length;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (pop.hidden) {
        if (input.value.trim() !== '') void run();
        return;
      }
      if (n === 0) return;
      e.preventDefault();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActive(active < 0 ? (step > 0 ? 0 : n - 1) : (active + step + n) % n);
    } else if (e.key === 'Enter' && !pop.hidden && active >= 0) {
      e.preventDefault();
      go(active);
    } else if (e.key === 'Escape' && !pop.hidden) {
      e.preventDefault();
      open(false);
    }
  });
  form.addEventListener('focusout', (e) => {
    if (!(e.relatedTarget instanceof Node) || !form.contains(e.relatedTarget)) open(false);
  });
}
