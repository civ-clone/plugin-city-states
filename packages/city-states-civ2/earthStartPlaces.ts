import Civilization from '@civ-clone/core-civilization/Civilization';
import Giblite from '@civ-clone/base-civilizations/Giblite/Giblite';
import Hormuzi from '@civ-clone/base-civilizations/Hormuzi/Hormuzi';
import Monegasque from '@civ-clone/base-civilizations/Monegasque/Monegasque';
import Ragusan from '@civ-clone/base-civilizations/Ragusan/Ragusan';
import Sidonian from '@civ-clone/base-civilizations/Sidonian/Sidonian';
import Singaporean from '@civ-clone/base-civilizations/Singaporean/Singaporean';
import Vatican from '@civ-clone/base-civilizations/Vatican/Vatican';
import Venetian from '@civ-clone/base-civilizations/Venetian/Venetian';

/**
 * Where each city state starts on Civilization II's Earth: its city, in degrees north and east. civ2-earth-generator finds
 *  the land for it on each of its maps. A start found earlier is kept clear of by the ones after it, so new ones go at the
 *  end. Any left too close to a neighbour's start doesn't play beside it, which `registerCivilizationAllowed` sees to.
 */
export const earthStartPlaces: [
  CivilizationType: typeof Civilization,
  latitude: number,
  longitude: number
][] = [
  // Monaco
  [Monegasque, 43.7, 7.4],
  // Byblos
  [Giblite, 34.1, 35.6],
  // Hormuz
  [Hormuzi, 27.1, 56.5],
  // Venice
  [Venetian, 45.4, 12.3],
  // Singapore
  [Singaporean, 1.4, 103.8],
  // Sidon
  [Sidonian, 33.6, 35.4],
  // Ragusa
  [Ragusan, 42.7, 18.1],
  // Vatican City
  [Vatican, 41.9, 12.5],
];

export default earthStartPlaces;
