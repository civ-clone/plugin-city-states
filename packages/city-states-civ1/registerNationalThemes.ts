import {
  AttributeRegistry,
  instance as attributeRegistryInstance,
} from '@civ-clone/core-civilization/AttributeRegistry';
import {
  Babylonian,
  Chinese,
  French,
  Roman,
} from '@civ-clone/civ1-civilization/Civilizations';
import Attribute from '@civ-clone/core-civilization/Attribute';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Giblite from '@civ-clone/base-civilizations/Giblite/Giblite';
import Hormuzi from '@civ-clone/base-civilizations/Hormuzi/Hormuzi';
import Monegasque from '@civ-clone/base-civilizations/Monegasque/Monegasque';
import Ragusan from '@civ-clone/base-civilizations/Ragusan/Ragusan';
import Sidonian from '@civ-clone/base-civilizations/Sidonian/Sidonian';
import Singaporean from '@civ-clone/base-civilizations/Singaporean/Singaporean';
import Vatican from '@civ-clone/base-civilizations/Vatican/Vatican';
import Venetian from '@civ-clone/base-civilizations/Venetian/Venetian';
import added from '@civ-clone/city-states/added';
import { nationalThemes } from '@civ-clone/civ1-civilization/registerNationalThemes';

/**
 * Civ1's music has a national theme only for its own 14 civilizations, so until these have themes of their own
 *  (civ-clone/web-renderer#801), each borrows one of theirs.
 */
export const borrowedThemes: Map<typeof Civilization, typeof Civilization> =
  new Map<typeof Civilization, typeof Civilization>([
    [Monegasque, French],
    [Giblite, Babylonian],
    [Hormuzi, Babylonian],
    [Venetian, Roman],
    [Singaporean, Chinese],
    [Sidonian, Babylonian],
    [Ragusan, Roman],
    [Vatican, Roman],
  ]);

/** A national theme for each of `civilizations`, the city states the game didn't have. */
export const registerNationalThemes: (
  attributeRegistry?: AttributeRegistry,
  civilizations?: (typeof Civilization)[]
) => void = (
  attributeRegistry: AttributeRegistry = attributeRegistryInstance,
  civilizations: (typeof Civilization)[] = added
): void =>
  [...borrowedThemes]
    .filter(([CivilizationType]) => civilizations.includes(CivilizationType))
    .forEach(([CivilizationType, Lender]) =>
      attributeRegistry.register(
        new Attribute(
          CivilizationType,
          'nationalTheme',
          nationalThemes.get(Lender)
        )
      )
    );

export default registerNationalThemes;
