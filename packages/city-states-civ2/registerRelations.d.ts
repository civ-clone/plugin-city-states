import Game from '@civ-clone/core-game/Game';
/**
 * War and peace with a city state in `game`, by Civilization II's rules (city-states' `registerRelations`), whose computer
 *  players otherwise make alliances and wars as their units meet, count border incidents, call for audiences, and lose
 *  contact as time passes. A city state does none of that, and no one does with it (`ConductsDiplomacy`): it is at peace
 *  with everyone it meets until one of them goes to war with it. Going to war with it costs a player's reputation what
 *  breaking any peace does, and a Senate has its say.
 */
export declare const registerRelations: (game: Game) => void;
export default registerRelations;
