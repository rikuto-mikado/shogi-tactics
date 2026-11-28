/** Thumb-friendly control strip under the board (44px targets, clear disabled states). */
import type { ComponentChildren } from 'preact';
import { Icon, type IconName } from './Icon.tsx';
import { cx } from '../cx.ts';

export interface ControlStripProps {
  readonly label: string;
  readonly onFirst?: (() => void) | undefined;
  readonly onPrev?: (() => void) | undefined;
  readonly onNext?: (() => void) | undefined;
  readonly onLast?: (() => void) | undefined;
  readonly onFlip: () => void;
  readonly onHint?: (() => void) | undefined;
  /** When provided, a play/pause toggle is shown (auto-play on explicit press only). */
  readonly onPlayToggle?: (() => void) | undefined;
  readonly playing?: boolean | undefined;
  readonly playDisabled?: boolean | undefined;
  readonly canBack: boolean;
  readonly canForward: boolean;
  readonly flipped: boolean;
  readonly hintActive?: boolean | undefined;
  readonly hintDisabled?: boolean | undefined;
  readonly labels: {
    readonly first: string;
    readonly prev: string;
    readonly next: string;
    readonly last: string;
    readonly flip: string;
    readonly hint: string;
    readonly play: string;
    readonly pause: string;
  };
  readonly firstIcon?: IconName | undefined;
}

function Btn(p: {
  label: string;
  onClick?: (() => void) | undefined;
  disabled?: boolean | undefined;
  pressed?: boolean | undefined;
  active?: boolean | undefined;
  tone?: 'study' | 'drill';
  children: ComponentChildren;
}) {
  return (
    <button
      type="button"
      className={cx('ctl-btn', p.active && `ctl-active ctl-${p.tone ?? 'study'}`)}
      onClick={p.onClick}
      disabled={p.disabled === true || !p.onClick}
      aria-label={p.label}
      title={p.label}
      aria-pressed={p.pressed}
    >
      {p.children}
    </button>
  );
}

export function ControlStrip(p: ControlStripProps) {
  const withPlay = Boolean(p.onPlayToggle);
  return (
    <div className={`ctl-strip ${withPlay ? 'ctl-7' : 'ctl-6'}`} role="toolbar" aria-label={p.label}>
      <Btn label={p.labels.first} onClick={p.onFirst} disabled={!p.canBack}>
        <Icon name={p.firstIcon ?? 'first'} />
      </Btn>
      <Btn label={p.labels.prev} onClick={p.onPrev} disabled={!p.canBack}>
        <Icon name="prev" />
      </Btn>
      {withPlay && (
        <Btn
          label={p.playing ? p.labels.pause : p.labels.play}
          onClick={p.onPlayToggle}
          disabled={p.playDisabled === true && p.playing !== true}
          pressed={p.playing ?? false}
          active={p.playing}
        >
          <Icon name={p.playing ? 'pause' : 'play'} />
        </Btn>
      )}
      <Btn label={p.labels.next} onClick={p.onNext} disabled={!p.canForward}>
        <Icon name="next" />
      </Btn>
      <Btn label={p.labels.last} onClick={p.onLast} disabled={!p.canForward}>
        <Icon name="last" />
      </Btn>
      <Btn label={p.labels.flip} onClick={p.onFlip} pressed={p.flipped}>
        <Icon name="flip" />
      </Btn>
      <Btn
        label={p.labels.hint}
        onClick={p.onHint}
        disabled={p.hintDisabled}
        pressed={p.hintActive ?? false}
        active={p.hintActive}
        tone="drill"
      >
        <Icon name="hint" />
      </Btn>
    </div>
  );
}
