import { useEffect, useState, type ReactNode, type ButtonHTMLAttributes } from 'react';
import QRCode from 'qrcode';
import type { Player } from '../room';

export function Avatar({ p, size = 64 }: { p: Pick<Player, 'name' | 'colour'>; size?: number }) {
  return (
    <span className="avatar" style={{ width: size, height: size, background: p.colour, fontSize: size * 0.42 }} aria-hidden="true">
      {p.name.trim()[0]?.toUpperCase() ?? '?'}
    </span>
  );
}

export function Btn({ kind = 'primary', className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: 'primary' | 'ghost' | 'quiet' }) {
  return <button className={`btn btn-${kind} ${className}`} {...rest} />;
}

export function QR({ url, size = 300 }: { url: string; size?: number }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    QRCode.toDataURL(url, { margin: 1, width: size * 2, color: { dark: '#0E1A2B', light: '#FBF3E4' } }).then(setSrc);
  }, [url, size]);
  return src ? <img src={src} width={size} height={size} alt={`QR code for ${url}`} /> : <div style={{ width: size, height: size }} />;
}

/** Big-screen wrapper: sizes everything from the screen width so it reads from the sofa. */
export function TV({ children, title, sub, right }: { children: ReactNode; title?: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="tv">
      <div className="snow" aria-hidden="true" />
      {(title || right) && (
        <header className="tv-head">
          <div>
            {title && <h1>{title}</h1>}
            {sub && <p className="muted">{sub}</p>}
          </div>
          {right}
        </header>
      )}
      <main className="tv-body">{children}</main>
    </div>
  );
}

export function Phone({ children, me, points }: { children: ReactNode; me?: Player; points?: number }) {
  return (
    <div className="phone">
      {me && (
        <header className="phone-head">
          <span className="row gap-s">
            <Avatar p={me} size={34} />
            <b>{me.name}</b>
          </span>
          {points !== undefined && <span className="display">{points.toLocaleString()} pts</span>}
        </header>
      )}
      <main className="phone-body">{children}</main>
    </div>
  );
}

export function Countdown({ secs, total }: { secs: number; total: number }) {
  const pct = total ? Math.max(0, Math.min(1, secs / total)) : 0;
  const r = 44, c = 2 * Math.PI * r;
  return (
    <div className="countdown" role="timer" aria-label={`${secs} seconds left`}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r={r} className="track" />
        <circle cx="50" cy="50" r={r} className="bar" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} transform="rotate(-90 50 50)" />
      </svg>
      <span className="display">{secs}</span>
    </div>
  );
}

/** Who's answered, for the TV. */
export function AnswerStrip({ players, inputs }: { players: Player[]; inputs: Record<string, unknown> }) {
  const done = players.filter((p) => inputs[p.id] !== undefined).length;
  return (
    <div className="answer-strip">
      <span className="muted">{done} of {players.length} in</span>
      <div className="row gap-s wrap">
        {players.map((p) => (
          <span key={p.id} className={`chip ${inputs[p.id] !== undefined ? 'chip-on' : ''}`}>
            <Avatar p={p} size={28} /> {p.name}
          </span>
        ))}
      </div>
    </div>
  );
}

export function ScoreList({ players, scores, delta }: { players: Player[]; scores: Record<string, number>; delta?: Record<string, number> }) {
  const sorted = [...players].sort((a, b) => (scores[b.id] ?? 0) - (scores[a.id] ?? 0));
  return (
    <ol className="scores">
      {sorted.map((p, i) => (
        <li key={p.id}>
          <span className="rank display">{i + 1}</span>
          <Avatar p={p} size={44} />
          <span className="grow">{p.name}</span>
          {delta && (delta[p.id] ?? 0) > 0 && <span className="delta">+{Math.round(delta[p.id]).toLocaleString()}</span>}
          <span className="display">{Math.round(scores[p.id] ?? 0).toLocaleString()}</span>
        </li>
      ))}
    </ol>
  );
}

export function Waiting({ text = 'Watch the TV' }: { text?: string }) {
  return (
    <div className="waiting">
      <div className="pulse" aria-hidden="true" />
      <p className="display big">{text}</p>
    </div>
  );
}

/** One-line scores for busy TV screens. */
export function ScoreChips({ players, scores, delta }: { players: Player[]; scores: Record<string, number>; delta?: Record<string, number> }) {
  return (
    <div className="score-chips">
      {[...players].sort((a, b) => (scores[b.id] ?? 0) - (scores[a.id] ?? 0)).map((p) => (
        <span key={p.id} className="chip">
          <Avatar p={p} size={28} /> {p.name} <b className="display">{Math.round(scores[p.id] ?? 0).toLocaleString()}</b>
          {delta?.[p.id] ? <span className="delta">+{Math.round(delta[p.id]).toLocaleString()}</span> : null}
        </span>
      ))}
    </div>
  );
}
