import added from './added';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import registerCityStates from './registerCityStates';

// The plugin loader imports this for its side effects, after the game's rule set: everything goes into the default game.
added.push(...registerCityStates(defaultGame));

export { registerCityStates };
export default registerCityStates;
