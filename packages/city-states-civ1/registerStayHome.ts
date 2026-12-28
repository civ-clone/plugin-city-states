import Game from '@civ-clone/core-game/Game';
import { registerStayHome as registerSharedStayHome } from '@civ-clone/city-states/registerStayHome';

export { STAY_HOME_PRIORITY } from '@civ-clone/city-states/registerStayHome';

/** City states' computer players keep to their city in `game` (city-states' `StayHome`). */
export const registerStayHome = (game: Game): void =>
  registerSharedStayHome(game, 'city-states-civ1');

export default registerStayHome;
