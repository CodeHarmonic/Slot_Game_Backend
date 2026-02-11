import {
  SpinResult,
  WinLine,
  GameConfig,
  DEFAULT_GAME_CONFIG,
  REGULAR_SYMBOLS,
  MULTIPLIER_SYMBOLS,
  EXTRA_BET_MULTIPLIER_SYMBOLS,
  EXTRA_BET_WEIGHTS,
  PAYTABLE,
  MULTIPLIER_VALUES,
  PAY_LINES,
  RegularSymbol,
  MultiplierSymbol,
} from './types';

export class GameEngine {
  private config: GameConfig;

  constructor(config: GameConfig = DEFAULT_GAME_CONFIG) {
    this.config = config;
  }

  /**
   * Pick a random element from an array
   */
  private pickRandom<T>(arr: readonly T[]): T {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  /**
   * Pick a random element using weighted probabilities
   */
  private pickWeighted(weights: Record<string, number>): string {
    const entries = Object.entries(weights);
    const totalWeight = entries.reduce((sum, [, w]) => sum + w, 0);
    let random = Math.random() * totalWeight;

    for (const [symbol, weight] of entries) {
      random -= weight;
      if (random <= 0) return symbol;
    }

    return entries[0][0]; // fallback
  }

  /**
   * Generate a regular reel strip of 3 symbols (top, middle, bottom)
   */
  private generateRegularReel(): RegularSymbol[] {
    return [
      this.pickRandom(REGULAR_SYMBOLS),
      this.pickRandom(REGULAR_SYMBOLS),
      this.pickRandom(REGULAR_SYMBOLS),
    ];
  }

  /**
   * Generate the multiplier reel strip of 3 symbols (top, middle, bottom)
   * In Extra Bet mode, uses weighted distribution favoring higher multipliers
   */
  private generateMultiplierReel(extraBet: boolean = false): MultiplierSymbol[] {
    if (extraBet) {
      // Extra Bet: no 1x, weighted toward higher multipliers
      return [
        this.pickWeighted(EXTRA_BET_WEIGHTS) as MultiplierSymbol,
        this.pickWeighted(EXTRA_BET_WEIGHTS) as MultiplierSymbol,
        this.pickWeighted(EXTRA_BET_WEIGHTS) as MultiplierSymbol,
      ];
    }
    // Normal mode: uniform distribution
    return [
      this.pickRandom(MULTIPLIER_SYMBOLS),
      this.pickRandom(MULTIPLIER_SYMBOLS),
      this.pickRandom(MULTIPLIER_SYMBOLS),
    ];
  }

  /**
   * Generate all 4 reels: 3 regular + 1 multiplier
   */
  private generateReelStops(extraBet: boolean = false): string[][] {
    return [
      this.generateRegularReel(),
      this.generateRegularReel(),
      this.generateRegularReel(),
      this.generateMultiplierReel(extraBet),
    ];
  }

  /**
   * Evaluate pay lines across the 3 regular reels and return winning lines.
   *
   * For each pay line, read the symbol at the designated row for each of
   * reels 0-2. If all 3 match (with wild substituting for any), it's a win.
   * Wild is not paid on its own — at least one non-wild symbol must be present.
   */
  private evaluatePayLines(reelStops: string[][], bet: number): WinLine[] {
    const winLines: WinLine[] = [];

    for (let lineId = 0; lineId < PAY_LINES.length; lineId++) {
      const [r0, r1, r2] = PAY_LINES[lineId];
      const symbols = [
        reelStops[0][r0],
        reelStops[1][r1],
        reelStops[2][r2],
      ];

      // Determine the matching symbol (ignoring wilds)
      const nonWilds = symbols.filter(s => s !== 'wild');

      // All wilds — no payout (wild not paid on its own)
      if (nonWilds.length === 0) continue;

      // Check if all non-wild symbols are the same
      const matchSymbol = nonWilds[0];
      const allMatch = nonWilds.every(s => s === matchSymbol);

      if (!allMatch) continue;

      // All 3 positions match (wilds filled in)
      const paytableMultiplier = PAYTABLE[matchSymbol];
      if (paytableMultiplier === undefined) continue;

      winLines.push({
        lineId,
        symbol: matchSymbol,
        count: 3,
        winAmount: bet * paytableMultiplier,
      });
    }

    return winLines;
  }

  /**
   * Validate bet amount
   */
  public validateBet(bet: number): boolean {
    if (typeof bet !== 'number' || isNaN(bet)) {
      throw new Error('Bet must be a valid number');
    }
    if (bet <= 0) {
      throw new Error('Bet must be greater than 0');
    }
    if (bet < this.config.minBet) {
      throw new Error(`Bet must be at least ${this.config.minBet}`);
    }
    if (bet > this.config.maxBet) {
      throw new Error(`Bet cannot exceed ${this.config.maxBet}`);
    }
    return true;
  }

  /**
   * Execute a spin and return the result
   * @param bet - Base bet amount (payout is calculated on this)
   * @param extraBet - If true, uses Extra Bet multiplier pool (no 1x, weighted high)
   */
  public spin(bet: number, extraBet: boolean = false): SpinResult {
    this.validateBet(bet);

    const reelStops = this.generateReelStops(extraBet);

    // Multiplier is the center (index 1) symbol of reel 3
    const multiplierSymbol = reelStops[3][1] as MultiplierSymbol;
    const multiplier = MULTIPLIER_VALUES[multiplierSymbol];

    // Evaluate pay lines across the 3 regular reels
    const winLines = this.evaluatePayLines(reelStops, bet);

    // Total win = sum of all line wins × multiplier
    const lineWinSum = winLines.reduce((sum, wl) => sum + wl.winAmount, 0);
    const totalWin = lineWinSum * multiplier;

    return {
      reelStops,
      winLines,
      totalWin,
      multiplier,
    };
  }

  /**
   * Get a random processing delay between min and max
   */
  public getProcessingDelay(): number {
    const { processingDelayMin, processingDelayMax } = this.config;
    return Math.floor(
      Math.random() * (processingDelayMax - processingDelayMin + 1) + processingDelayMin
    );
  }

  /**
   * Get current game configuration
   */
  public getConfig(): GameConfig {
    return { ...this.config };
  }
}

export const gameEngine = new GameEngine();
