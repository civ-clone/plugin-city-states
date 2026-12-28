import Game from '@civ-clone/core-game/Game';
/** The id of the rule by which a battle puts off a city state's peace. */
export declare const WAR_GOES_ON: string;
/** War and peace with a city state in `game`, by Civilization's rules (city-states' `registerRelations`). */
export declare const registerRelations: (game: Game) => void;
export default registerRelations;
