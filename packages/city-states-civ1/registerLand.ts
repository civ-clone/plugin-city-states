import Game from '@civ-clone/core-game/Game';
import { registerLand as registerSharedLand } from '@civ-clone/city-states/registerLand';

export {
  isLandOf,
  isMilitary,
  landKeptOff,
} from '@civ-clone/city-states/registerLand';

/** A city state's land in `game` (city-states' `registerLand`), which Civilization's rules ask of as a unit moves. */
export const registerLand = (game: Game): void =>
  registerSharedLand(game, 'city-states-civ1');

export default registerLand;
