import Game from '@civ-clone/core-game/Game';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import registerBuilds from './registerBuilds';
import registerFromHome from './registerFromHome';
import registerGiftPrice from './registerGiftPrice';
import { registerLand } from '@civ-clone/city-states/registerLand';
import { registerLeaveLand } from '@civ-clone/city-states/registerLeaveLand';
import registerRelations from './registerRelations';
import { registerStayHome } from '@civ-clone/city-states/registerStayHome';

const PREFIX = 'city-states-civ3';

/**
 * Ahead of the errands of Civilization III's own computer players, which come before their other strategies (`High`, 1000):
 *  a city state sends nobody out to a colony, to build a Radar Tower or to stand guard elsewhere.
 */
export const KEEPS_HOME_PRIORITY = 900;

/** What Civilization III's rules need of the add-on's city states. The rules have no Earth, and no national music. */
export const register = (game: Game): void => {
  registerRelations(game);
  registerLand(game, PREFIX);
  registerStayHome(game, PREFIX, KEEPS_HOME_PRIORITY);
  registerLeaveLand(game, PREFIX, KEEPS_HOME_PRIORITY);
  registerFromHome(game);
  registerBuilds(game);
  registerGiftPrice(game);
};

// The plugin loader imports this for its side effects, after the add-on.
register(defaultGame);

export {
  registerBuilds,
  registerFromHome,
  registerGiftPrice,
  registerRelations,
};
export default register;
