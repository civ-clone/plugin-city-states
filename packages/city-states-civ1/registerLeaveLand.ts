import Game from '@civ-clone/core-game/Game';
import { registerLeaveLand as registerSharedLeaveLand } from '@civ-clone/city-states/registerLeaveLand';

/** Computer players' military units leave a city state's land in `game` (city-states' `LeaveLand`). */
export const registerLeaveLand = (game: Game): void =>
  registerSharedLeaveLand(game, 'city-states-civ1');

export default registerLeaveLand;
