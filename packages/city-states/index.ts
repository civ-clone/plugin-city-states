import added from './added';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import registerCityStates from './registerCityStates';
import registerInfluence from './registerInfluence';
import registerStrategies from './registerStrategies';

// The plugin loader imports this for its side effects, after the game's rule set: everything goes into the default game.
added.push(...registerCityStates(defaultGame));
registerInfluence(defaultGame);
registerStrategies(defaultGame);

export { registerCityStates, registerInfluence, registerStrategies };
export default registerCityStates;
