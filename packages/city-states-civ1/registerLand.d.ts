import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
/**
 * Whether `cityState` counts `player` as being on its land at `tile`: inside its borders, where the game has them, or else
 *  on dry land its city could work, but not what another player's city is on or is working, nor what one of the player's
 *  own could work. Not only those it's working, as Civilization's
 *  treaties have it: a city stops working a tile as soon as another player's unit is there.
 */
export declare const isLandOf: (
  game: Game,
  player: Player,
  cityState: Player,
  tile: Tile
) => boolean;
/**
 * A city state's land. A move onto the land of anyone you have a treaty with breaks it, by Civilization's rules, but:
 *
 * - a unit that can't attack, and carries none that can, moves onto a city state's without a word. Soldiers
 *   break the peace where the treaty covers the tile (one it works and has improved, or any inside its borders), as does
 *   pillaging;
 * - each turn a player ends with units there, of any kind, costs them influence, unless they're its friend (`OnLand`),
 *   which they're told as the first of them gets there (`tellOfLand`).
 */
export declare const registerLand: (game: Game) => void;
export default registerLand;
