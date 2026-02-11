import { Server, Socket } from 'socket.io';
import { gameEngine } from '../game/GameEngine';
import { SpinRequest, SOCKET_EVENTS } from '../game/types';

/**
 * Register game-related socket event handlers
 */
export function registerGameHandlers(io: Server, socket: Socket): void {
  socket.on(SOCKET_EVENTS.SPIN, async (data: SpinRequest) => {
    const socketId = socket.id;

    console.log(`[SERVER] Received spin request from ${socketId}`);
    console.log(`[SERVER] Bet amount: ${data?.bet}, Extra Bet: ${data?.extraBet ?? false}`);

    try {
      if (!data || typeof data.bet === 'undefined') {
        throw new Error('Invalid spin request: bet amount is required');
      }

      const { bet, extraBet = false } = data;

      gameEngine.validateBet(bet);

      console.log(`[SERVER] Processing spin with bet: ${bet}, extraBet: ${extraBet}`);

      const delay = gameEngine.getProcessingDelay();
      console.log(`[SERVER] Simulating processing delay: ${delay}ms`);

      await new Promise(resolve => setTimeout(resolve, delay));

      const result = gameEngine.spin(bet, extraBet);

      console.log(`[SERVER] Generated result:`);
      console.log(`[SERVER]   Reels: ${JSON.stringify(result.reelStops)}`);
      console.log(`[SERVER]   Multiplier: ${result.multiplier}x`);
      console.log(`[SERVER]   Total win: ${result.totalWin}`);
      if (result.winLines.length > 0) {
        console.log(`[SERVER]   Win lines: ${JSON.stringify(result.winLines)}`);
      }

      socket.emit(SOCKET_EVENTS.SPIN_RESULT, result);
      console.log(`[SERVER] Sent spinResult to ${socketId}`);

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      console.error(`[SERVER] Error processing spin: ${errorMessage}`);

      socket.emit(SOCKET_EVENTS.ERROR, {
        message: errorMessage,
        code: 'SPIN_ERROR',
      });
    }
  });
}

/**
 * Handle socket connection
 */
export function handleConnection(io: Server, socket: Socket): void {
  console.log(`[SERVER] ========================================`);
  console.log(`[SERVER] Client connected: ${socket.id}`);
  console.log(`[SERVER] Total clients: ${io.sockets.sockets.size}`);
  console.log(`[SERVER] ========================================`);

  registerGameHandlers(io, socket);

  socket.on('disconnect', (reason: string) => {
    console.log(`[SERVER] ========================================`);
    console.log(`[SERVER] Client disconnected: ${socket.id}`);
    console.log(`[SERVER] Reason: ${reason}`);
    console.log(`[SERVER] Remaining clients: ${io.sockets.sockets.size}`);
    console.log(`[SERVER] ========================================`);
  });

  socket.on('error', (error: Error) => {
    console.error(`[SERVER] Socket error for ${socket.id}: ${error.message}`);
  });
}
