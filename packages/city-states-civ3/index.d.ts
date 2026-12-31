import Game from '@civ-clone/core-game/Game';
import registerBuilds from './registerBuilds';
import registerFromHome from './registerFromHome';
import registerGiftPrice from './registerGiftPrice';
import registerRelations from './registerRelations';
/**
 * Ahead of the errands of Civilization III's own computer players, which come before their other strategies (`High`, 1000):
 *  a city state sends nobody out to a colony, to build a Radar Tower or to stand guard elsewhere.
 */
export declare const KEEPS_HOME_PRIORITY = 900;
/** What Civilization III's rules need of the add-on's city states. The rules have no Earth, and no national music. */
export declare const register: (game: Game) => void;
export {
  registerBuilds,
  registerFromHome,
  registerGiftPrice,
  registerRelations,
};
export default register;
