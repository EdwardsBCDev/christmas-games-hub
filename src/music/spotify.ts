import type { MusicPlayer, PlaylistInfo, Track } from './types';

/**
 * Spotify on the TV: PKCE sign-in (no secret needed), the Web Playback SDK so the TV browser itself
 * becomes the speaker, and the Web API for playlists and playback control.
 * Needs the app owner on Spotify Premium, and `${origin}/spotify-callback` added as a Redirect URI.
 */
const CLIENT_ID = import.meta.env.VITE_SPOTIFY_CLIENT_ID as string | undefined;
const SCOPES = 'streaming user-read-email user-read-private user-read-playback-state user-modify-playback-state playlist-read-private playlist-read-collaborative';
const K = { token: 'qft-token', refresh: 'qft-refresh', expiry: 'qft-expiry', verifier: 'qft-verifier', back: 'qft-back' };
export const redirectUri = () => `${location.origin}/spotify-callback`;
export const spotifyConfigured = () => Boolean(CLIENT_ID);

function b64url(bytes: ArrayBuffer | Uint8Array) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function signIn() {
  if (!CLIENT_ID) throw new Error('VITE_SPOTIFY_CLIENT_ID is not set');
  const verifier = b64url(crypto.getRandomValues(new Uint8Array(48)));
  const challenge = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
  localStorage.setItem(K.verifier, verifier);
  localStorage.setItem(K.back, location.pathname);
  const q = new URLSearchParams({ client_id: CLIENT_ID, response_type: 'code', redirect_uri: redirectUri(), scope: SCOPES, code_challenge_method: 'S256', code_challenge: challenge });
  location.href = `https://accounts.spotify.com/authorize?${q}`;
}

function saveTokens(d: { access_token: string; refresh_token?: string; expires_in: number }) {
  localStorage.setItem(K.token, d.access_token);
  if (d.refresh_token) localStorage.setItem(K.refresh, d.refresh_token);
  localStorage.setItem(K.expiry, String(Date.now() + (d.expires_in - 60) * 1000));
}

/** Called on /spotify-callback. Returns the path to go back to. */
export async function finishSignIn(): Promise<string> {
  const p = new URLSearchParams(location.search);
  const back = localStorage.getItem(K.back) || '/';
  const code = p.get('code');
  if (!code || !CLIENT_ID) return back;
  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: CLIENT_ID, grant_type: 'authorization_code', code, redirect_uri: redirectUri(), code_verifier: localStorage.getItem(K.verifier) ?? '' }),
  });
  if (res.ok) saveTokens(await res.json());
  return back;
}

export function signedIn() {
  return Boolean(localStorage.getItem(K.token) || localStorage.getItem(K.refresh));
}
export function signOut() {
  Object.values(K).forEach((k) => localStorage.removeItem(k));
}

async function token(): Promise<string> {
  const t = localStorage.getItem(K.token);
  if (t && Number(localStorage.getItem(K.expiry)) > Date.now()) return t;
  const refresh = localStorage.getItem(K.refresh);
  if (!refresh || !CLIENT_ID) throw new Error('Not signed in to Spotify');
  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: CLIENT_ID, grant_type: 'refresh_token', refresh_token: refresh }),
  });
  if (!res.ok) { signOut(); throw new Error('Spotify sign-in expired'); }
  saveTokens(await res.json());
  return localStorage.getItem(K.token)!;
}

async function api(path: string, init: RequestInit = {}) {
  const res = await fetch(`https://api.spotify.com/v1${path}`, { ...init, headers: { Authorization: `Bearer ${await token()}`, 'Content-Type': 'application/json', ...(init.headers ?? {}) } });
  if (res.status === 204) return null;
  if (!res.ok) throw new Error(`Spotify ${res.status}: ${await res.text().catch(() => '')}`.slice(0, 200));
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

/** Only playlists the account owns or collaborates on can be read in Development Mode (Spotify, Feb 2026). */
export async function myPlaylists(): Promise<PlaylistInfo[]> {
  const me = await api('/me');
  const out: PlaylistInfo[] = [];
  let next: string | null = '/me/playlists?limit=50';
  while (next && out.length < 200) {
    const page: any = await api(next.replace('https://api.spotify.com/v1', ''));
    for (const p of page.items ?? []) {
      if (!p) continue;
      if (p.owner?.id !== me.id && !p.collaborative) continue;
      out.push({ id: p.id, name: p.name, count: p.items?.total ?? p.tracks?.total ?? 0, image: p.images?.[0]?.url });
    }
    next = page.next;
  }
  return out;
}

export async function playlistTracks(id: string): Promise<Track[]> {
  const out: Track[] = [];
  let next: string | null = `/playlists/${id}/items?limit=50`;
  while (next && out.length < 400) {
    let page: any;
    try {
      page = await api(next.replace('https://api.spotify.com/v1', ''));
    } catch (e) {
      // Older apps may still be on /tracks
      if (next.includes('/items') && String(e).includes('404')) { next = next.replace('/items', '/tracks'); continue; }
      throw e;
    }
    for (const row of page.items ?? []) {
      const t = row?.item ?? row?.track;
      if (!t || t.type !== 'track' || t.is_local || !t.uri) continue;
      out.push({ uri: t.uri, title: t.name, artists: (t.artists ?? []).map((a: any) => a.name), art: t.album?.images?.[0]?.url ?? '', durationMs: t.duration_ms ?? 180000 });
    }
    next = page.next;
  }
  return out;
}

// ---------- Playback ----------
declare global {
  interface Window { Spotify?: any; onSpotifyWebPlaybackSDKReady?: () => void }
}
let sdkPlayer: any = null;
let sdkDeviceId: string | null = null;

/** Turns this browser into a Spotify speaker called "Edwards Games TV". Call from a click so audio is allowed. */
export async function connectTvSpeaker(): Promise<string> {
  if (sdkDeviceId) { sdkPlayer?.activateElement?.(); return sdkDeviceId; }
  if (!window.Spotify) {
    await new Promise<void>((resolve, reject) => {
      window.onSpotifyWebPlaybackSDKReady = () => resolve();
      const s = document.createElement('script');
      s.src = 'https://sdk.scdn.co/spotify-player.js';
      s.onerror = () => reject(new Error('Could not load the Spotify player'));
      document.head.appendChild(s);
    });
  }
  sdkPlayer = new window.Spotify.Player({ name: 'Edwards Games TV', getOAuthToken: (cb: (t: string) => void) => token().then(cb), volume: 0.9 });
  const id = await new Promise<string>((resolve, reject) => {
    sdkPlayer.addListener('ready', ({ device_id }: { device_id: string }) => resolve(device_id));
    sdkPlayer.addListener('initialization_error', ({ message }: any) => reject(new Error(message)));
    sdkPlayer.addListener('authentication_error', ({ message }: any) => reject(new Error(message)));
    sdkPlayer.addListener('account_error', () => reject(new Error('Spotify Premium is needed to play on the TV')));
    sdkPlayer.connect();
    setTimeout(() => reject(new Error('Spotify player took too long to start')), 15000);
  });
  sdkPlayer.activateElement?.();
  sdkDeviceId = id;
  return id;
}

export const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const DEV_KEY = 'qft-device';
export const savedDevice = (): { id: string; name: string } | null => { try { return JSON.parse(localStorage.getItem(DEV_KEY) || 'null'); } catch { return null; } };
export const saveDevice = (d: { id: string; name: string }) => localStorage.setItem(DEV_KEY, JSON.stringify(d));

/** Best guess at "the TV" among the speakers Spotify can see. */
export function pickTv(devs: { id: string; name: string; type: string }[]) {
  const saved = savedDevice();
  return devs.find((d) => saved && d.name === saved.name) ?? devs.find((d) => /tv/i.test(d.type)) ?? devs.find((d) => /\b(lg|tv|webos)\b/i.test(d.name)) ?? null;
}

export async function otherDevices(): Promise<{ id: string; name: string; type: string }[]> {
  const d = await api('/me/player/devices');
  return (d?.devices ?? []).filter((x: any) => x.id).map((x: any) => ({ id: x.id, name: x.name, type: x.type }));
}

async function position(): Promise<{ playing: boolean; ms: number } | null> {
  if (sdkPlayer && sdkDeviceId && currentDevice === sdkDeviceId) {
    const s = await sdkPlayer.getCurrentState();
    return s ? { playing: !s.paused, ms: s.position } : null;
  }
  const p = await api('/me/player');
  return p ? { playing: Boolean(p.is_playing), ms: p.progress_ms ?? 0 } : null;
}

let currentDevice = '';
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function spotifyPlayer(deviceId: string, deviceName = ''): MusicPlayer {
  currentDevice = deviceId;
  const lost = (e: unknown) => /404|NO_ACTIVE_DEVICE|Device not found/i.test(String(e));
  /** The speaker id changes if the TV's Spotify app restarts. Find it again by name, wake it up, and carry on. */
  const recover = async () => {
    const devs = await otherDevices().catch(() => []);
    const hit = devs.find((d) => d.id === deviceId) ?? (deviceName ? devs.find((d) => d.name === deviceName) : undefined) ?? (deviceId === sdkDeviceId ? undefined : pickTv(devs));
    if (!hit) throw new Error(`Spotify can't see ${deviceName || 'the TV'} right now. Open the Spotify app on the TV (same account), then press Try again.`);
    deviceId = hit.id; deviceName = hit.name; currentDevice = hit.id; saveDevice(hit);
    await api('/me/player', { method: 'PUT', body: JSON.stringify({ device_ids: [hit.id], play: false }) }).catch(() => {});
    await sleep(900);
  };
  const raw = (t: Track, fromMs: number) => api(`/me/player/play?device_id=${encodeURIComponent(deviceId)}`, { method: 'PUT', body: JSON.stringify({ uris: [t.uri], position_ms: Math.max(0, Math.round(fromMs)) }) });
  const start = async (t: Track, fromMs: number) => {
    try { await raw(t, fromMs); }
    catch (e) { if (!lost(e)) throw e; await recover(); await raw(t, fromMs); }
  };
  const pause = async () => {
    if (sdkPlayer && deviceId === sdkDeviceId) await sdkPlayer.pause();
    else await api(`/me/player/pause?device_id=${encodeURIComponent(deviceId)}`, { method: 'PUT' }).catch(() => {});
  };
  return {
    kind: 'spotify',
    async playClip(t, fromMs, ms, onStarted) {
      await start(t, fromMs);
      // Wait until audio is really moving, so a 1-second clip is a real second
      const t0 = Date.now();
      let began = 0;
      while (Date.now() - t0 < 8000) {
        const p = await position().catch(() => null);
        if (p?.playing && p.ms >= fromMs + 30) { began = Date.now() - (p.ms - fromMs); break; }
        await sleep(80);
      }
      if (!began) began = Date.now();
      onStarted?.();
      const left = began + ms - Date.now();
      if (left > 0) await sleep(left);
      await pause();
    },
    async play(t, fromMs) { await start(t, fromMs); },
    pause,
  };
}
