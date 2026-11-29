import { useMemo } from 'react';
import { GAMES, gameById } from '../games/registry';
import { useNow } from '../lib/hooks';
import { playersOf, roomApi, useRoom, type Room } from '../room';
import { Avatar, Btn, QR, ScoreList, TV } from './common';

export function HostScreen({ code }: { code: string }) {
  const room = useRoom(code);
  const api = useMemo(() => roomApi(code), [code]);
  const now = useNow();
  if (room === undefined) return <TV><p className="display big">Loading…</p></TV>;
  if (room === null) return <TV title="Room not found"><Btn onClick={() => (location.href = '/')}>Start again</Btn></TV>;
  const players = playersOf(room);
  const game = gameById(room.gameId);

  if (room.phase === 'game' && game?.Host) {
    return (
      <TV title={game.name} sub={`Room ${code}`} right={<span className="pill">Join: {location.host}/join/{code}</span>}>
        <game.Host room={room} players={players} api={api} now={now} />
      </TV>
    );
  }
  return <Lobby room={room} code={code} />;
}

function Lobby({ room, code }: { room: Room; code: string }) {
  const api = roomApi(code);
  const players = playersOf(room);
  const cup = room.cup ?? {};
  const joinUrl = `${location.origin}/join/${code}`;
  const leader = [...players].sort((a, b) => (cup[b.id] ?? 0) - (cup[a.id] ?? 0))[0];
  const hasCup = Object.keys(cup).length > 0;

  const start = (id: string) => {
    const g = gameById(id)!;
    if (g.externalUrl) { window.open(g.externalUrl, '_blank'); return; }
    if (!g.ready || !g.create) return;
    if (players.length < g.minPlayers) { alert(`${g.name} needs at least ${g.minPlayers} players.`); return; }
    api.startGame(id, g.create(players), (room.gameRun ?? 0) + 1);
  };

  return (
    <TV
      title="Edwards Christmas Games"
      sub="Pick a game. Everyone plays on their phone."
      right={hasCup && leader ? <span className="pill">Festive Cup leader <b>{leader.name} · {(cup[leader.id] ?? 0).toLocaleString()}</b></span> : undefined}
    >
      <div className="lobby">
        <div className="lobby-side">
        <section className={`join-card ${hasCup ? 'join-compact' : ''}`}>
          <h2 className="display">Scan to join</h2>
          <QR url={joinUrl} size={hasCup ? 150 : 260} />
          <p className="small">or go to <b>{location.host}</b> and enter</p>
          <p className="code display">{code}</p>
        </section>
        {hasCup && (
          <section className="cup panel">
            <h2 className="display">Festive Cup</h2>
            <ScoreList players={players} scores={cup} delta={room.lastResult && Date.now() - room.lastResult.at < 120000 ? room.lastResult.points : undefined} />
            <Btn kind="quiet" onClick={() => confirm('Reset the Festive Cup to zero?') && api.resetCup()}>Reset cup</Btn>
          </section>
        )}
        </div>
        <section className="lobby-main">
          <div className="row gap-m baseline">
            <h2 className="display">In the room</h2>
            <span className="muted">{players.length} {players.length === 1 ? 'player' : 'players'}</span>
          </div>
          <div className="players">
            {players.map((p) => (
              <div key={p.id} className="player">
                <Avatar p={p} size={72} />
                <span>{p.name}{p.kid ? ' ★' : ''}</span>
                <button className="remove" aria-label={`Remove ${p.name}`} onClick={() => confirm(`Remove ${p.name} from the room?`) && api.remove(p.id)}>×</button>
              </div>
            ))}
            {!players.length && <p className="muted">Waiting for players to scan the code…</p>}
          </div>
          <h2 className="display">Choose a game</h2>
          <div className="games">
            {GAMES.map((g) => (
              <button key={g.id} className={`game-card ${g.ready ? '' : 'game-soon'}`} onClick={() => start(g.id)} disabled={!g.ready}>
                <span className="row between"><span className="display">{g.name}</span><span className="tag">{g.ready ? g.tag : 'Coming soon'}</span></span>
                <span className="blurb">{g.blurb}</span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </TV>
  );
}
