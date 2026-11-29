/** Loose answer matching for typed guesses: ignores case, punctuation, "the", and small typos. */
export function norm(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\b(the|a|an)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function lev(a: string, b: string): number {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}

/** True if the guess is close enough to any of the accepted answers. */
export function matches(guess: string, accepted: string[]): boolean {
  const g = norm(guess);
  if (g.length < 2) return false;
  return accepted.some((raw) => {
    const a = norm(raw);
    if (!a) return false;
    if (g === a) return true;
    // whole-word containment, e.g. "a turkey" vs "turkey" or "roast turkey"
    if (a.length >= 4 && (` ${g} `.includes(` ${a} `) || ` ${a} `.includes(` ${g} `)) && Math.min(a.length, g.length) / Math.max(a.length, g.length) > 0.4) return true;
    const allowed = a.length <= 4 ? 0 : a.length <= 7 ? 1 : 2;
    return lev(g, a) <= allowed;
  });
}

export function shuffle<T>(xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Ways a song title might reasonably be typed: drops "- Remastered 2011", "(feat. X)" and other brackets. */
export function titleVariants(title: string): string[] {
  const noDash = title.replace(/\s+-\s+.*$/, '');
  const noTagged = noDash.replace(/\s*[([][^)\]]*\b(feat|ft|with|remaster|remastered|version|edit|live|mono|stereo|mix|from|radio)\b[^)\]]*[)\]]/gi, '');
  const noBrackets = noDash.replace(/\s*[([][^)\]]*[)\]]/g, '');
  return [...new Set([title, noDash, noTagged, noBrackets].map((s) => s.trim()).filter(Boolean))];
}

export function displayTitle(title: string) {
  return titleVariants(title)[2] ?? title;
}
