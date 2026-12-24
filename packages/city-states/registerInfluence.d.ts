import { ScienceCityState } from './CityStateTypes';
import Game from '@civ-clone/core-game/Game';
/** The types the add-on has of its own. */
export declare const ownTypes: (typeof ScienceCityState)[];
/**
 * City states' friends and allies in `game` (base-city-state-influence), with the add-on's numbers, the gold each gives as
 *  a player meets it (`welcome`), and the add-on's types: Science,
 *  Gold and Production in the capital, and Luxuries, one happier citizen, in the largest cities.
 */
export declare const registerInfluence: (game: Game) => void;
export default registerInfluence;
