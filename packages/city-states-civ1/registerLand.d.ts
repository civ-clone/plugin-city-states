import Game from '@civ-clone/core-game/Game';
export {
  isLandOf,
  isMilitary,
  landKeptOff,
} from '@civ-clone/city-states/registerLand';
/** A city state's land in `game` (city-states' `registerLand`), which Civilization's rules ask of as a unit moves. */
export declare const registerLand: (game: Game) => void;
export default registerLand;
