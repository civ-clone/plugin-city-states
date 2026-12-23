import AIStrategy from '@civ-clone/base-strategy-ai/Strategies/lib/AIStrategy';
import Game from '@civ-clone/core-game/Game';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
/**
 * A computer player's military units leave a city state's land where being there costs influence: they were there before
 *  the two met, or while they were at war or friends. Their routes and steps go round it (`registerLand`), so they don't
 *  come back.
 */
export declare class LeaveLand extends AIStrategy {
  private _game;
  private _blocked;
  constructor(game: Game);
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction): boolean;
  private isUnwelcome;
  private wake;
  private leave;
  private blockedFor;
  private nextStep;
}
export default LeaveLand;
