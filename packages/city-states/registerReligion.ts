import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import FoundsReligions from '@civ-clone/core-religion/Rules/FoundsReligions';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import { isCityState } from '@civ-clone/base-city-state/cityStateOf';

/**
 * City states found no pantheon and no religion in `game`, and don't count towards how many religions the world can
 *  have. Only the Religion add-on asks: without it, this changes nothing.
 */
export const registerReligion = (game: Game): void => {
  game.rules.register(
    new FoundsReligions(
      'city-states:religion/founds-none',
      new Criterion((player: Player): boolean => isCityState(game, player)),
      new Effect((): boolean => false)
    )
  );
};

export default registerReligion;
