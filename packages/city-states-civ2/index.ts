import {
  EarthStartPlaceRegistry,
  instance as earthStartPlaceRegistryInstance,
} from '@civ-clone/core-world-generator/EarthStartPlaceRegistry';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import Civilization from '@civ-clone/core-civilization/Civilization';
import EarthStartPlace from '@civ-clone/core-world-generator/EarthStartPlace';
import added from '@civ-clone/city-states/added';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import earthStartPlaces from './earthStartPlaces';
import registerCivilizationAllowed from '@civ-clone/civ2-earth-generator/registerCivilizationAllowed';
import registerGiftPrice from './registerGiftPrice';
import { registerLand } from '@civ-clone/city-states/registerLand';
import { registerLeaveLand } from '@civ-clone/city-states/registerLeaveLand';
import registerRelations from './registerRelations';
import { registerStayHome } from '@civ-clone/city-states/registerStayHome';

/** The registries `register` fills. */
export interface Registries {
  earthStartPlaces: EarthStartPlaceRegistry;
  rules: RuleRegistry;
}

/**
 * What Civilization II's rules need of each city state the add-on brought: its real place on the Earth, and the rule that
 *  keeps it off an Earth beside a civilization that starts too close. They have no national music.
 */
export const register = (
  game: Registries = {
    earthStartPlaces: earthStartPlaceRegistryInstance,
    rules: ruleRegistryInstance,
  },
  civilizations: (typeof Civilization)[] = added
): void => {
  game.earthStartPlaces.register(
    ...earthStartPlaces
      .filter(([CivilizationType]) => civilizations.includes(CivilizationType))
      .map(
        ([CivilizationType, latitude, longitude]) =>
          new EarthStartPlace(CivilizationType, latitude, longitude)
      )
  );
  registerCivilizationAllowed(civilizations, game.rules, game.earthStartPlaces);
};

// The plugin loader imports this for its side effects, after the add-on. The rest need the whole game.
register();
registerRelations(defaultGame);
registerLand(defaultGame, 'city-states-civ2');
registerStayHome(defaultGame, 'city-states-civ2');
registerLeaveLand(defaultGame, 'city-states-civ2');
registerGiftPrice(defaultGame);

export { registerGiftPrice, registerRelations };
export default register;
