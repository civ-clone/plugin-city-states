import Civilization from '@civ-clone/core-civilization/Civilization';
/**
 * Where each city state starts on Civilization II's Earth: its city, in degrees north and east. civ2-earth-generator finds
 *  the land for it on each of its maps. A start found earlier is kept clear of by the ones after it, so new ones go at the
 *  end. Any left too close to a neighbour's start doesn't play beside it, which `registerCivilizationAllowed` sees to.
 */
export declare const earthStartPlaces: [
  CivilizationType: typeof Civilization,
  latitude: number,
  longitude: number
][];
export default earthStartPlaces;
