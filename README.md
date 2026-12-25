# Toon Twin

Family game: upload a photo, get your animated doppelgänger with the character's picture beside it.

## Deploy in Coolify

Public repository `https://github.com/EdwardsBCDev/christmas-games-hub`, branch `toon-twin`, build pack **Dockerfile**, port **3000**.

| Variable | Needed | What it is |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | yes | Claude API key |
| `FAMILY_PASSWORD` | yes | Password the family types once on each phone. Nobody can sign in until it is set |
| `CLAUDE_MODEL` | no | Default `claude-sonnet-5-6` |
| `DAILY_LIMIT` | no | Most matches in a day, default 150 |

These are runtime variables, not build variables.

Photos go to the Claude API for the match and are not saved on the server. Character pictures are linked from the Disney API, AniList and Wikipedia.
