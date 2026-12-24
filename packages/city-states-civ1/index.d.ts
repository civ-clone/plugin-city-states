import { EarthStartTileRegistry } from '@civ-clone/civ1-earth-generator/EarthStartTileRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import { AttributeRegistry } from '@civ-clone/core-civilization/AttributeRegistry';
import Civilization from '@civ-clone/core-civilization/Civilization';
import registerGiftPrice from './registerGiftPrice';
import registerLand from './registerLand';
import registerLeaveLand from './registerLeaveLand';
import registerRelations from './registerRelations';
import registerStayHome from './registerStayHome';
/** The registries `register` fills, named after `Game`'s slots (`earthStartTiles` is civ1-game's). */
export interface Registries {
  attributes: AttributeRegistry;
  earthStartTiles: EarthStartTileRegistry;
  rules: RuleRegistry;
}
/**
 * What Civilization's rules need of each city state the add-on brought: a national theme, borrowed from one of
 *  Civilization's own civilizations, its real place on every Earth map, and the rule that keeps it off an Earth map beside
 *  a civilization that starts too close.
 */
export declare const register: (
  game?: Registries,
  civilizations?: (typeof Civilization)[]
) => void;
export {
  registerGiftPrice,
  registerLand,
  registerLeaveLand,
  registerRelations,
  registerStayHome,
};
export default register;
