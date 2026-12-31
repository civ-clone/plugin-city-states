import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import LeaveLand from './Strategies/LeaveLand';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import PriorityRule from '@civ-clone/core-strategy/Rules/Priority';
import PriorityValue from '@civ-clone/core-rule/Priority';
import { STAY_HOME_PRIORITY } from './registerStayHome';
import Strategy from '@civ-clone/core-strategy/Strategy';

/**
 * Computer players' military units leave a city state's land in `game` where being there costs them (`LeaveLand`). The
 *  rule's id starts with `prefix`, the glue package's. `priority` is as in `registerStayHome`.
 */
export const registerLeaveLand = (
  game: Game,
  prefix: string,
  priority: number = STAY_HOME_PRIORITY
): void => {
  const leaveLand = new LeaveLand(game);

  game.rules.register(
    new PriorityRule(
      `${prefix}:strategy/priority/leave-land`,
      new Criterion(
        // As with `StayHome`: ahead of the rule set's own, but for the survey as a turn starts.
        (action: PlayerAction, strategy: Strategy): boolean =>
          strategy === leaveLand && !(action instanceof BeforeTurn)
      ),
      new Effect((): PriorityValue => new PriorityValue(priority))
    )
  );
  game.strategies.register(leaveLand);
};

export default registerLeaveLand;
