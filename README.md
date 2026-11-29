# Edwards Christmas Games

One screen (the TV) hosts. Everyone else scans a QR code and plays on their phone.
Players join once for the whole night, the host picks games from the lobby, and points
from every game add up in the **Festive Cup**.

## Games

| Game | Status | Notes |
|---|---|---|
| Family Quiz | Prototype | 10 questions, half Christmas. Players who join as "Kid" get an easier question each round. Speed bonus. |
| Survey Says | Prototype | Family Fortunes style. Typed answers are matched loosely. Rankings in `src/content/survey.ts` are our own guesses; edit freely. |
| Most Likely To | Prototype | Secret votes, with points for agreeing with the room. Needs 3+ players. |
| Fake Out | Prototype | Write a fake answer, then spot the real one. Needs 3+ players. |
| Tune Trivia | Linked | Opens the existing Tune Trivia app if `VITE_TUNE_TRIVIA_URL` is set. Moves in later. |
| Quick Fire Tunes | Prototype | Heardle-style: 1s, 2s, 5s then 10s clips; type artist and song. The TV signs in to Spotify and becomes the speaker. Has a silent demo playlist for testing. |

All questions and prompts live in `src/content/` as plain lists, so they're easy to add to.

## Run it

```bash
npm install
npm run dev
```

With no Firebase settings it runs in **local test mode**: open `/` in one tab and host,
then open the join link in more tabs of the same browser to act as phones.

For real play across phones, copy `.env.example` to `.env.local` and fill in the Firebase
values (the Tune Trivia project is fine: this app keeps its data under `/hub`, separate
from Tune Trivia's `/rooms`). Then add the rules in `database.rules.json` to the
Realtime Database rules, alongside the existing `rooms` rule.

## Spotify (Quick Fire Tunes)

1. Set `VITE_SPOTIFY_CLIENT_ID` (Tune Trivia's Spotify app is fine).
2. In the Spotify developer dashboard, add `https://YOUR-DOMAIN/spotify-callback` as a Redirect URI.
3. On the TV, open Quick Fire Tunes and sign in with the Premium account. Spotify's 2026 rules mean the
   game can only read playlists that account **owns or collaborates on**, so build party playlists there
   (add the kids as collaborators so they can add songs).
4. Music plays from the TV's browser by default. You can pick another Spotify device (e.g. a speaker) instead.

## Deploy on Coolify

1. New resource → this repo → build pack **Dockerfile**.
2. Add the `VITE_*` variables and tick **Build variable** on each (Vite bakes them in at build time).
3. Set the domain. Routes like `/tv/SNOW` and `/join/SNOW` are handled by `nginx.conf`.

## Adding a game

Each game is one file in `src/games/` exporting a `GameModule`: a `create()` that returns the
starting state, a `Host` component for the TV and a `Phone` component. The TV runs the game
logic; phones only send their answer for the current step with `api.submit()`. Register it
in `src/games/registry.ts`.
