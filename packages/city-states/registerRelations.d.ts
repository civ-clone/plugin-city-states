import CityStateDiplomacy from './lib/CityStateDiplomacy';
import Game from '@civ-clone/core-game/Game';
/** The id of the rule by which a battle puts off a city state's peace, in the glue package `prefix`. */
export declare const warGoesOn: (prefix: string) => string;
/**
 * War and peace with a city state, in the rule set's own terms (`diplomacy`): in Civilization's, any two who have met
 *  without a treaty are at war, and in Civilization II's, they aren't until one of them goes to it. The ids of its rules
 *  start with `prefix`, the glue package's. In either:
 *
 * - a player who sees its city, or a tile inside its borders where the game has them (Culture), has met it, however they
 *   came to see it: a map they were shown, say. The rule sets themselves have the player know of whoever's city they see
 *   (`Sighting`), but meet them only as units do;
 * - it makes peace with everyone it meets, other city states included, and with those it met before this did;
 * - it holds no talks, so it never demands tribute or decides on war in them, a Diplomat's audience included: that ends as
 *   it begins, and the engine's event `city-state:no-talks` says so (the player, the city state). Those a player opens
 *   (Deals) it holds while at peace;
 * - a peace it breaks itself is made again at once. One a player breaks, however they do it (a declaration, a sneak
 *   attack, a city incited, a call to war), is a war they began, until they stop fighting and ask for peace;
 * - no computer player is talked into breaking its peace with one it's a friend of;
 * - computer players, who decide on war and peace in talks, decide on it before their turns instead (`TakeCityState`).
 */
export declare const registerRelations: (
  game: Game,
  prefix: string,
  diplomacy: CityStateDiplomacy
) => void;
export default registerRelations;
