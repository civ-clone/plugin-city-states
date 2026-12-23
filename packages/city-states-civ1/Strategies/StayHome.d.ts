import AIStrategy from '@civ-clone/base-strategy-ai/Strategies/lib/AIStrategy';
import City from '@civ-clone/core-city/City';
import Game from '@civ-clone/core-game/Game';
import Knowledge from '@civ-clone/base-strategy-ai/lib/Knowledge';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import { ProductionPolicy } from '@civ-clone/simple-ai-client/lib/Civ1/buildItemInCity';
/** Civilization's judgement, but for how well it guards its city. */
export declare const cityStateKnowledge: Knowledge;
/** What a city state's city builds: it sends no one exploring, and one Settlers is enough to work its land. */
export declare const cityStatePolicy: ProductionPolicy;
/**
 * A city state's computer player keeps to its city. Once that's founded, its units guard it, attack only an enemy next
 *  to them that they're much stronger than, and come home if they're away; its Settlers work the land around it; and it builds
 *  for itself, never to explore, to settle, to go to war elsewhere or for the space race.
 *
 * It takes these choices from the rule set's own strategies, and leaves it the rest: research, government, taxes and
 *  keeping order.
 */
export declare class StayHome extends AIStrategy {
  private _game;
  private _terrainWork;
  private _filling;
  private _builtAt;
  private _overreached;
  private _away;
  constructor(game: Game);
  /** Whether a city has grown since it built a worker it couldn't support, if it has. */
  canFound(city: City): boolean;
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction): Promise<boolean>;
  private sizeOf;
  private isWorker;
  private build;
  private reconsider;
  private callHome;
  private forgetAbroad;
  private unitTurn;
  private attackNeighbour;
  private oddsAgainst;
}
export default StayHome;
