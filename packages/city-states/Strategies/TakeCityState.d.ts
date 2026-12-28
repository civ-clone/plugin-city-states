import CityStateDiplomacy from '../lib/CityStateDiplomacy';
import Game from '@civ-clone/core-game/Game';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
/** How likely an aggressive leader is to go to war with a city state it could take, each turn. */
export declare const AI_WAR_CHANCE = 0.05;
/**
 * City states hold no talks, in which the rule sets' computer players decide on war and peace, so they decide here,
 *  before their turns, by the rule set's own judgement (`CityStateDiplomacy`).
 *
 * An aggressive leader goes to war now and then with a city state on land it has a city on, when the rule set's own
 *  test says it would win (`wouldWin`): not one it's on good terms with, nor one whose ally it's at peace with, nor under a
 *  Senate. Any other takes the peace a city state offers once they've stopped fighting; so does an aggressive one that
 *  wouldn't go to war with it now.
 */
export declare class TakeCityState extends Strategy {
  private _diplomacy;
  private _game;
  constructor(game: Game, diplomacy: CityStateDiplomacy);
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction): boolean;
  private mayTake;
  private wouldTake;
  private sharesLand;
}
export default TakeCityState;
