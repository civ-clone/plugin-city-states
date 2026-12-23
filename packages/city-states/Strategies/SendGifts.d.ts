import Game from '@civ-clone/core-game/Game';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
/**
 * A computer player with gold to spare sends a gift now and then, before its turn: to the city state it wants most
 *  (`CityStateTypeWorth`), of those a gift can make its ally or its friend, or keep so. It sends the smallest that does,
 *  or else the largest it can where one more like it would, and saves up where neither does. It doesn't send one soon after
 *  another, which would be worth less, nor try for an ally's place that's out of reach. The game's random numbers are
 *  drawn only when there's a gift to send.
 */
export declare class SendGifts extends Strategy {
  private _game;
  constructor(game: Game);
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction): boolean;
  private wanted;
}
export default SendGifts;
