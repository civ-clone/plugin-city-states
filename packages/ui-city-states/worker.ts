import Attribute from '@civ-clone/core-civilization/Attribute';
import type { BuildingStyle } from '@civ-clone/ui-worker-client/workerRules';
import type Civilization from '@civ-clone/core-civilization/Civilization';
import Giblite from '@civ-clone/base-civilizations/Giblite/Giblite';
import Hormuzi from '@civ-clone/base-civilizations/Hormuzi/Hormuzi';
import Monegasque from '@civ-clone/base-civilizations/Monegasque/Monegasque';
import Ragusan from '@civ-clone/base-civilizations/Ragusan/Ragusan';
import Sidonian from '@civ-clone/base-civilizations/Sidonian/Sidonian';
import Singaporean from '@civ-clone/base-civilizations/Singaporean/Singaporean';
import Vatican from '@civ-clone/base-civilizations/Vatican/Vatican';
import Venetian from '@civ-clone/base-civilizations/Venetian/Venetian';
import added from '@civ-clone/city-states/added';
import { instance as attributeRegistryInstance } from '@civ-clone/core-civilization/AttributeRegistry';

/** The tradition each city state's buildings are built in, for the 3D map (`BuildingStyle`), by where it is. */
export const buildingStyles: readonly [typeof Civilization, BuildingStyle][] = [
  [Monegasque, 'stone'],
  [Giblite, 'earthen'],
  [Hormuzi, 'earthen'],
  [Venetian, 'stone'],
  [Singaporean, 'eastern'],
  [Sidonian, 'earthen'],
  [Ragusan, 'stone'],
  [Vatican, 'stone'],
];

// The City states add-on's worker part, after the game's worker rules: each city state it brought gets its
//  `buildingStyle` attribute, which the 3D map reads with its other attributes.
buildingStyles
  .filter(([CivilizationType]) => added.includes(CivilizationType))
  .forEach(([CivilizationType, style]) =>
    attributeRegistryInstance.register(
      new Attribute(CivilizationType, 'buildingStyle', style)
    )
  );
