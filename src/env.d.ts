/// <reference types="astro/client" />

declare namespace App {
  interface Locals {
    /** Set by the entry page so MDX components (<Board>, <Move>, …) can resolve data. */
    entry?: {
      meta: import('./content/schema.ts').EntryMeta;
      lang: import('./i18n/utils.ts').Lang;
      /** Every entry (any status), for resolving `from` positions. */
      lookup: import('./lib/line.ts').MetaLookup;
      /** Entries visible in this build (for links, maps and summaries). */
      visible: readonly import('./content/schema.ts').EntryMeta[];
      /** Position ids that already have an anchor on this page (first <Board> wins). */
      anchored: Set<string>;
      /** Every <Board> of the body in document order (scanned from the MDX source). */
      cards: readonly import('./lib/studio/types.ts').StudioCard[];
      /** Card indexes already claimed by a rendered <Board>. */
      usedCards: Set<number>;
    };
    /** Counter for unique <Term> tooltip ids within a page. */
    termCount?: number;
  }
}

// Lets plain `tsc --noEmit` resolve .astro imports (astro check type-checks them properly).
declare module '*.astro' {
  const Component: (props: Record<string, unknown>) => unknown;
  export default Component;
}

declare module '*.md?raw' {
  const content: string;
  export default content;
}
