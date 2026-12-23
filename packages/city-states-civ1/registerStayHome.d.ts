import Game from '@civ-clone/core-game/Game';
/**
 * Ahead of the rule set's own strategies, which have no priority, and after those of an add-on that gives its own one, so
 *  that a city state still does what the add-on has a city or a unit of its own do.
 */
export declare const STAY_HOME_PRIORITY = 1000;
/** City states' computer players keep to their city in `game` (`StayHome`). */
export declare const registerStayHome: (game: Game) => void;
export default registerStayHome;
