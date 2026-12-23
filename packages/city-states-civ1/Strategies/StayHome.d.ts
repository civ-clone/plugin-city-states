import AIStrategy from '@civ-clone/base-strategy-ai/Strategies/lib/AIStrategy';
import Game from '@civ-clone/core-game/Game';
import Knowledge from '@civ-clone/base-strategy-ai/lib/Knowledge';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import { ProductionPolicy } from '@civ-clone/simple-ai-client/lib/Civ1/buildItemInCity';
/** How many units a city state has to guard it before its city builds something else rather than one more. */
export declare const GUARD = 4;
/** The fewest defenders it builds before anything else: all it has is one city. */
export declare const DEFENDERS = 2;
/** Civilization's judgement, but for how well it guards its city. */
export declare const cityStateKnowledge: Knowledge;
/** What a city state's city builds: it sends no one exploring, and one Settlers is enough to work its land. */
export declare const cityStatePolicy: ProductionPolicy;
/**
 * A city state's computer player keeps to its city. Once that's founded, its units guard it, attack only an enemy next
 *  to them that they're stronger than, and come home if they're away; its Settlers work the land around it; and it builds
 *  for itself, never to explore, to settle, to go to war elsewhere or for the space race.
 *
 * It takes these choices from the rule set's own strategies, and leaves it the rest: research, government, taxes and
 *  keeping order.
 */
export declare class StayHome extends AIStrategy {
  private _game;
  private _terrainWork;
  constructor(game: Game);
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction): Promise<boolean>;
  private build;
  private forgetAbroad;
  private unitTurn;
  private attackNeighbour;
  private oddsAgainst;
}
export default StayHome;
