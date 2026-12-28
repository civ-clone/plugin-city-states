import { EarthStartPlaceRegistry } from '@civ-clone/core-world-generator/EarthStartPlaceRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Civilization from '@civ-clone/core-civilization/Civilization';
import registerGiftPrice from './registerGiftPrice';
import registerRelations from './registerRelations';
/** The registries `register` fills. */
export interface Registries {
  earthStartPlaces: EarthStartPlaceRegistry;
  rules: RuleRegistry;
}
/**
 * What Civilization II's rules need of each city state the add-on brought: its real place on the Earth, and the rule that
 *  keeps it off an Earth beside a civilization that starts too close. They have no national music.
 */
export declare const register: (
  game?: Registries,
  civilizations?: (typeof Civilization)[]
) => void;
export { registerGiftPrice, registerRelations };
export default register;
