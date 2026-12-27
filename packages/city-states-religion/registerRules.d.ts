import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
/** What these rules read of a game's religions: Religion's state of the game, or a stand-in for it in a test. */
export type Religions = {
  /** Whether `player` founded a religion. */
  founded(player: Player): boolean;
  /** Whether `player` founded a religion that holds Shared Altars, and `cityState`'s city follows it. */
  sharesAltars(player: Player, cityState: Player): boolean;
};
/** What `game`'s religions are, as Religion's state of the game has them: none, until Religion's rules are in it. */
export declare const religionsOf: (game: Game) => Religions;
/**
 * City states and Religion together in `game`:
 *  - a Faith type of city state, which gives its friends and its ally faith in their capital, as Science gives research;
 *  - the Shared Altars founder belief: the founder's influence with each city state following the religion fades half as
 *    fast. How fast it comes back from below 0 is as ever.
 * The belief is offered after Religion's own. A computer player wants it more the more city states it has met.
 */
export declare const register: (game: Game, religions?: Religions) => void;
export default register;
