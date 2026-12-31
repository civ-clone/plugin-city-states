import Bombardment from '@civ-clone/civ3/computer-player/Strategies/Bombardment';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Leaders from '@civ-clone/civ3/computer-player/Strategies/Leaders';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import PriorityRule from '@civ-clone/core-strategy/Rules/Priority';
import PriorityValue from '@civ-clone/core-rule/Priority';
import Strategy from '@civ-clone/core-strategy/Strategy';
import { isCityState } from '@civ-clone/base-city-state/cityStateOf';

/** Before it is told to keep home (`KEEPS_HOME_PRIORITY`). */
export const FROM_HOME_PRIORITY = 800;

/**
 * What a city state's units do in `game` without leaving it, as Civilization III's other computer players have them: its
 *  great leaders are put to work, and its guns bombard an enemy in range. With nothing of the kind to do they keep home.
 */
export const registerFromHome = (game: Game): void =>
  game.rules.register(
    new PriorityRule(
      'city-states-civ3:strategy/priority/from-home',
      new Criterion(
        (action: PlayerAction, strategy: Strategy): boolean =>
          [Bombardment, Leaders].some((Type) => strategy instanceof Type) &&
          isCityState(game, action.player())
      ),
      new Effect((): PriorityValue => new PriorityValue(FROM_HOME_PRIORITY))
    )
  );

export default registerFromHome;
