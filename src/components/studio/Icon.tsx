/** Small inline icons (stroke, 24×24). Decorative: always aria-hidden. */
const PATHS = {
  back: 'M15 18l-6-6 6-6',
  first: 'M6 5v14M18 6l-7 6 7 6',
  prev: 'M15 6l-6 6 6 6',
  next: 'M9 6l6 6-6 6',
  last: 'M18 5v14M6 6l7 6-7 6',
  play: 'M8 5l11 7-11 7z',
  pause: 'M8 5v14M16 5v14',
  flip: 'M7 4v14M4 15l3 3 3-3M17 20V6M14 9l3-3 3 3',
  hint: 'M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z',
  bookmark: 'M6 4h12v17l-6-4-6 4z',
  check: 'M5 12l5 5 9-10',
  board: 'M4 4h16v16H4zM4 9.3h16M4 14.6h16M9.3 4v16M14.6 4v16',
  restart: 'M4 4v6h6M4.5 15a8 8 0 102-8.5L4 10',
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({
  name,
  filled = false,
  className = 'h-5 w-5',
}: {
  name: IconName;
  filled?: boolean;
  className?: string;
}) {
  const solid = filled || name === 'play';
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill={solid ? 'currentColor' : 'none'}
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
