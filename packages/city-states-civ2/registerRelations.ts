import ConductsDiplomacy from '@civ-clone/civ2-diplomacy/Rules/ConductsDiplomacy';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import diplomacy from './diplomacy';
import { isCityState } from '@civ-clone/base-city-state/cityStateOf';
import { registerRelations as registerSharedRelations } from '@civ-clone/city-states/registerRelations';

/**
 * War and peace with a city state in `game`, by Civilization II's rules (city-states' `registerRelations`), whose computer
 *  players otherwise make alliances and wars as their units meet, count border incidents, call for audiences, and lose
 *  contact as time passes. A city state does none of that, and no one does with it (`ConductsDiplomacy`): it is at peace
 *  with everyone it meets until one of them goes to war with it. Going to war with it costs a player's reputation what
 *  breaking any peace does, and a Senate has its say.
 */
export const registerRelations = (game: Game): void => {
  game.rules.register(
    new ConductsDiplomacy(
      'city-states-civ2:player/conducts-diplomacy/not-city-states',
      new Criterion(
        (one: Player, other: Player): boolean =>
          isCityState(game, one) || isCityState(game, other)
      ),
      new Effect((): boolean => false)
    )
  );
  registerSharedRelations(game, 'city-states-civ2', diplomacy(game));
};

export default registerRelations;
