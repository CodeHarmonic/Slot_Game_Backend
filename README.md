# Slot Game Backend

Socket.IO backend for a 4-reel slot machine with multiplier reel and Extra Bet mode.

## Quick Start

```bash
npm install
npm run dev      # Development (auto-reload)
npm run build    # Compile TypeScript
npm start        # Run compiled server
```

Server runs on `http://localhost:3001` with WebSocket on `ws://localhost:3001`.

## Architecture

```
src/
├── server.ts              # Express + Socket.IO setup (port 3001)
├── game/
│   ├── types.ts           # Interfaces, symbols, paytable, pay lines
│   └── GameEngine.ts      # Reel generation, win evaluation, bet validation
└── socket/
    └── gameHandlers.ts    # Socket event handlers (spin → spinResult)
```

## Game Mechanics

### Reel Layout (3 rows × 4 columns)

| | Reel 0 | Reel 1 | Reel 2 | Reel 3 (Multiplier) |
|---|---|---|---|---|
| Top | regular | regular | regular | multiplier |
| **Middle** | regular | regular | regular | **active multiplier** |
| Bottom | regular | regular | regular | multiplier |

### Symbols

**Regular** (reels 0–2): `gem_blue`, `gem_green`, `gem_red`, `card_j`, `card_k`, `card_q`, `wild`

**Multiplier** (reel 3): `mult_1x`, `mult_2x`, `mult_3x`, `mult_5x`, `mult_10x`, `mult_15x`

### Paytable (3-of-a-kind × bet)

| Symbol | Multiplier |
|---|---|
| gem_blue | 15× |
| gem_green | 12× |
| gem_red | 9× |
| card_k | 4.8× |
| card_q | 4× |
| card_j | 3.2× |
| wild | Substitutes for any (no own payout) |

### Pay Lines (across reels 0–2)

```
Line 0: [1,1,1]  middle row       ── ── ──
Line 1: [0,1,2]  diagonal ↘        \
Line 2: [2,1,0]  diagonal ↗        /
Line 3: [0,0,0]  top row          ── ── ──
Line 4: [2,2,2]  bottom row       ── ── ──
```

### Win Calculation

```
lineWin  = bet × paytable[symbol]
totalWin = sum(all lineWins) × multiplier (center of reel 3)
```

### Extra Bet Mode

When `extraBet: true` is sent with the spin request:
- Removes `mult_1x` from the multiplier pool
- Weighted distribution favoring higher multipliers: 2× (35%), 3× (28%), 5× (20%), 10× (12%), 15× (5%)

## Socket API

### `spin` (client → server)

```json
{ "bet": 10, "extraBet": false }
```

### `spinResult` (server → client)

```json
{
  "reelStops": [
    ["card_k", "gem_blue", "card_q"],
    ["card_k", "gem_green", "card_k"],
    ["card_k", "gem_red", "wild"],
    ["mult_2x", "mult_5x", "mult_1x"]
  ],
  "winLines": [
    { "lineId": 0, "symbol": "card_k", "count": 3, "winAmount": 48 }
  ],
  "totalWin": 240,
  "multiplier": 5
}
```

### `error` (server → client)

```json
{ "message": "Bet must be at least 1", "code": "SPIN_ERROR" }
```

## Endpoints

| Route | Description |
|---|---|
| `GET /health` | Returns `{ status, timestamp, uptime }` |

## Configuration

| Setting | Value |
|---|---|
| Port | 3001 |
| CORS origin | `http://localhost:8080` |
| Bet range | 1–1000 |
| Spin delay | 2–3s (simulated) |
