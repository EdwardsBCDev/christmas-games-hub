export interface Track {
  uri: string;
  title: string;
  artists: string[];
  art: string;
  durationMs: number;
}

export interface PlaylistInfo {
  id: string;
  name: string;
  count: number;
  image?: string;
}

/** Something that can play a clip on the TV. */
export interface MusicPlayer {
  readonly kind: 'spotify' | 'demo';
  /** Play `ms` of the track from `fromMs`. Resolves once the clip has finished (timed from when audio actually started). */
  playClip(track: Track, fromMs: number, ms: number, onStarted?: () => void): Promise<void>;
  /** Play freely from a point (used for the reveal). */
  play(track: Track, fromMs: number): Promise<void>;
  pause(): Promise<void>;
}
