import Game from '@civ-clone/core-game/Game';
/** Before it is told to keep home (`KEEPS_HOME_PRIORITY`). */
export declare const FROM_HOME_PRIORITY = 800;
/**
 * What a city state's units do in `game` without leaving it, as Civilization III's other computer players have them: its
 *  great leaders are put to work, and its guns bombard an enemy in range. With nothing of the kind to do they keep home.
 */
export declare const registerFromHome: (game: Game) => void;
export default registerFromHome;
