import {
  EarthStartTileRegistry,
  instance as earthStartTileRegistryInstance,
} from '@civ-clone/civ1-earth-generator/EarthStartTileRegistry';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import {
  AttributeRegistry,
  instance as attributeRegistryInstance,
} from '@civ-clone/core-civilization/AttributeRegistry';
import Civilization from '@civ-clone/core-civilization/Civilization';
import added from '@civ-clone/city-states/added';
import registerCivilizationAllowed from '@civ-clone/civ1-earth-generator/registerCivilizationAllowed';
import registerEarthStartTiles from './registerEarthStartTiles';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import registerGiftPrice from './registerGiftPrice';
import registerLand from './registerLand';
import registerLeaveLand from './registerLeaveLand';
import registerNationalThemes from './registerNationalThemes';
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
export const register = (
  game: Registries = {
    attributes: attributeRegistryInstance,
    earthStartTiles: earthStartTileRegistryInstance,
    rules: ruleRegistryInstance,
  },
  civilizations: (typeof Civilization)[] = added
): void => {
  registerNationalThemes(game.attributes, civilizations);
  registerEarthStartTiles(game.earthStartTiles, civilizations);
  registerCivilizationAllowed(civilizations, game.rules, game.earthStartTiles);
};

// The plugin loader imports this for its side effects, after the add-on. The rest need the whole game.
register();
registerRelations(defaultGame);
registerLand(defaultGame);
registerStayHome(defaultGame);
registerLeaveLand(defaultGame);
registerGiftPrice(defaultGame);

export {
  registerGiftPrice,
  registerLand,
  registerLeaveLand,
  registerRelations,
  registerStayHome,
};
export default register;
