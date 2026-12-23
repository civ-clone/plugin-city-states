import { EarthStartTileRegistry } from '@civ-clone/civ1-earth-generator/EarthStartTileRegistry';
import Civilization from '@civ-clone/core-civilization/Civilization';
/** The Earth start tiles of `civilizations`, the city states the game didn't have. */
export declare const registerEarthStartTiles: (
  earthStartTileRegistry?: EarthStartTileRegistry,
  civilizations?: (typeof Civilization)[]
) => void;
export default registerEarthStartTiles;
