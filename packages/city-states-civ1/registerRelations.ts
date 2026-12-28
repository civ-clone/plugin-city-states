import {
  registerRelations as registerSharedRelations,
  warGoesOn,
} from '@civ-clone/city-states/registerRelations';
import Game from '@civ-clone/core-game/Game';
import diplomacy from './diplomacy';

/** The id of the rule by which a battle puts off a city state's peace. */
export const WAR_GOES_ON = warGoesOn('city-states-civ1');

/** War and peace with a city state in `game`, by Civilization's rules (city-states' `registerRelations`). */
export const registerRelations = (game: Game): void =>
  registerSharedRelations(game, 'city-states-civ1', diplomacy(game));

export default registerRelations;
