// Symbol definitions
export const REGULAR_SYMBOLS = [
  'gem_blue', 'gem_green', 'gem_red',
  'card_j', 'card_k', 'card_q',
  'wild',
] as const;

export const MULTIPLIER_SYMBOLS = [
  'mult_1x', 'mult_2x', 'mult_3x', 'mult_5x', 'mult_10x', 'mult_15x',
] as const;

// Extra Bet mode: removes 1x, higher weights for big multipliers
export const EXTRA_BET_MULTIPLIER_SYMBOLS = [
  'mult_2x', 'mult_3x', 'mult_5x', 'mult_10x', 'mult_15x',
] as const;

// Weights for extra bet mode (higher = more likely)
export const EXTRA_BET_WEIGHTS: Record<string, number> = {
  mult_2x: 35,   // ~35%
  mult_3x: 28,   // ~28%
  mult_5x: 20,   // ~20%
  mult_10x: 12,  // ~12%
  mult_15x: 5,   // ~5%
};

export type RegularSymbol = typeof REGULAR_SYMBOLS[number];
export type MultiplierSymbol = typeof MULTIPLIER_SYMBOLS[number];

// Paytable: bet multipliers for 3-of-a-kind (wild not paid on its own)
export const PAYTABLE: Record<string, number> = {
  gem_blue:  15,
  gem_green: 12,
  gem_red:   9,
  card_k:    4.8,
  card_q:    4,
  card_j:    3.2,
};

// Multiplier values extracted from symbol IDs
export const MULTIPLIER_VALUES: Record<MultiplierSymbol, number> = {
  mult_1x:  1,
  mult_2x:  2,
  mult_3x:  3,
  mult_5x:  5,
  mult_10x: 10,
  mult_15x: 15,
};

// Pay line patterns: [reel0Row, reel1Row, reel2Row] (0=top, 1=middle, 2=bottom)
export const PAY_LINES: [number, number, number][] = [
  [1, 1, 1], // Line 0: middle row
  [0, 1, 2], // Line 1: diagonal top-left to bottom-right
  [2, 1, 0], // Line 2: diagonal bottom-left to top-right
  [0, 0, 0], // Line 3: top row
  [2, 2, 2], // Line 4: bottom row
];

// Client -> Server: Spin request
export interface SpinRequest {
  bet: number;
  extraBet?: boolean;  // Extra Bet mode: +50% cost, better multipliers
}

// Server -> Client: Spin result
export interface SpinResult {
  reelStops: string[][];  // 4 arrays (one per reel), each with 3 symbol IDs
  winLines: WinLine[];    // Winning pay lines (empty if no win)
  totalWin: number;       // Final win = sum(winAmounts) × multiplier
  multiplier: number;     // Numeric multiplier from center of reel 3
}

// Win line detail
export interface WinLine {
  lineId: number;      // Pay line index (0-4)
  symbol: string;      // Matching symbol ID
  count: number;       // Number of matching symbols (always 3)
  winAmount: number;   // Line win = bet × paytable multiplier (before reel multiplier)
}

// Game configuration
export interface GameConfig {
  minBet: number;
  maxBet: number;
  processingDelayMin: number;
  processingDelayMax: number;
}

// Socket event names
export const SOCKET_EVENTS = {
  SPIN: 'spin',
  SPIN_RESULT: 'spinResult',
  ERROR: 'error',
} as const;

// Default game configuration
export const DEFAULT_GAME_CONFIG: GameConfig = {
  minBet: 1,
  maxBet: 1000,
  processingDelayMin: 2000,
  processingDelayMax: 3000,
};
