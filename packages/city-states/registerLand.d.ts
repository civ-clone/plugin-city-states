import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** Whether `unit` is one a city state minds on its land: it can attack, or carries units that can. Aircraft aren't. */
export declare const isMilitary: (game: Game, unit: Unit) => boolean;
/**
 * Whether `cityState` counts `player` as being on its land at `tile`: inside its borders, where the game has them, or else
 *  on dry land that its city could work and no one else's could. Not only what it's working, as Civilization's treaties
 *  have it: a city stops working a tile as soon as another player's unit is there, and so does anyone else's.
 */
export declare const isLandOf: (
  game: Game,
  player: Player,
  cityState: Player,
  tile: Tile
) => boolean;
/** The city state whose land `tile` is, where being there with military units costs `player` influence, or `null`. */
export declare const landKeptOff: (
  game: Game,
  player: Player,
  tile: Tile
) => Player | null;
/**
 * A city state's land. A move onto the land of anyone you have a treaty with breaks it, by Civilization's rules and by
 *  Civilization II's, but a city state's is open to all, and only what a player does there (an attack, pillaging) breaks
 *  its peace. The ids of its rules start with `prefix`, the glue package's:
 *
 * - a unit that can't attack comes and goes for nothing, and so do aircraft;
 * - each turn a player ends with military units there (`isMilitary`), costs them influence, unless they're its
 *   friend (`OnLand`), which they're told as the first of them gets there (`tellOfLand`);
 * - computer players' military units go round it where that would cost them, as they do any treaty partner's, and leave
 *   it if they're there (`LeaveLand`).
 */
export declare const registerLand: (game: Game, prefix: string) => void;
export default registerLand;
