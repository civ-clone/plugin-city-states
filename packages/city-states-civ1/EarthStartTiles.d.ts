import Civilization from '@civ-clone/core-civilization/Civilization';
import { StartTilesBySize } from '@civ-clone/civ1-earth-generator/EarthStartTile';
/**
 * Each city state's start on every Earth map: the Grassland, Plains or River nearest its city that no other start is on
 *  (or Forest, Hills or Tundra, with none of those near). Most are too close to a neighbour's start to play beside it,
 *  which `registerCivilizationAllowed` sees to.
 */
export declare const earthStartTiles: [typeof Civilization, StartTilesBySize][];
export default earthStartTiles;
