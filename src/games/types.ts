import type { FC } from 'react';
import type { Player, Room, RoomApi } from '../room';

export interface GameProps {
  room: Room;
  players: Player[];
  api: RoomApi;
  /** The phone's own player (phones only). */
  me?: Player;
  now: number;
}

export interface GameModule {
  id: string;
  name: string;
  tag: string;
  blurb: string;
  minPlayers: number;
  /** false = shown on the picker as "coming soon" */
  ready: boolean;
  create?: (players: Player[]) => unknown;
  Host?: FC<GameProps>;
  Phone?: FC<GameProps>;
  /** Optional: open another app instead (used for Tune Trivia until it moves in). */
  externalUrl?: string;
}
