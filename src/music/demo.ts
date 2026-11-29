import type { MusicPlayer, PlaylistInfo, Track } from './types';

/** Silent stand-in for testing the game flow without Spotify. Clips "play" for the right length with no sound. */
export const DEMO_TRACKS: Track[] = [
  ['Mr. Brightside', ['The Killers']], ['Wonderwall', ['Oasis']], ['Last Christmas', ['Wham!']],
  ['Dancing Queen', ['ABBA']], ['Uptown Funk (feat. Bruno Mars)', ['Mark Ronson', 'Bruno Mars']], ['Africa', ['TOTO']],
  ['Shake It Off', ['Taylor Swift']], ['Bohemian Rhapsody - Remastered 2011', ['Queen']], ['Merry Xmas Everybody', ['Slade']],
  ['Don’t Stop Me Now', ['Queen']], ['Rolling in the Deep', ['Adele']], ['I Wanna Dance with Somebody (Who Loves Me)', ['Whitney Houston']],
].map(([title, artists], i) => ({ uri: `demo:${i}`, title: title as string, artists: artists as string[], art: '', durationMs: 210000 }));

export const DEMO_PLAYLIST: PlaylistInfo = { id: 'demo', name: 'Demo (no sound)', count: DEMO_TRACKS.length };

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const demoPlayer: MusicPlayer = {
  kind: 'demo',
  async playClip(_t, _from, ms, onStarted) {
    await wait(300); // pretend start-up lag
    onStarted?.();
    await wait(ms);
  },
  async play() {},
  async pause() {},
};
