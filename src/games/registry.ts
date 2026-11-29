import { fakeout } from './fakeout';
import { likely } from './likely';
import { quickfire } from './quickfire';
import { quiz } from './quiz';
import { survey } from './survey';
import type { GameModule } from './types';

const tune: GameModule = {
  id: 'tune', name: 'Tune Trivia', tag: 'Music', blurb: 'Everyone picks a song for the prompt. Guess who chose what.',
  minPlayers: 3, ready: Boolean(import.meta.env.VITE_TUNE_TRIVIA_URL), externalUrl: import.meta.env.VITE_TUNE_TRIVIA_URL || undefined,
};

export const GAMES: GameModule[] = [quickfire, quiz, survey, likely, fakeout, tune];
export const gameById = (id?: string) => GAMES.find((g) => g.id === id);
