import Civilization from '@civ-clone/core-civilization/Civilization';
import Game from '@civ-clone/core-game/Game';
/**
 * City states in `game`: what holds one to its single city (base-city-state), and the eight nations that only ever play
 *  as one, with their leaders, attributes and attitudes, and their city's name. They go in the game's list of city
 *  states, not among its civilizations, so none is drawn for an ordinary player. Returns those added.
 *
 * Another civilization may have a city state's name among its own cities' (Rome's Venice): both keep it until the city
 *  state is founded, which takes it.
 */
export declare const registerCityStates: (
  game: Game
) => (typeof Civilization)[];
export default registerCityStates;
