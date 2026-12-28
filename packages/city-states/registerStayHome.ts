import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import PriorityRule from '@civ-clone/core-strategy/Rules/Priority';
import PriorityValue from '@civ-clone/core-rule/Priority';
import StayHome from './Strategies/StayHome';
import Strategy from '@civ-clone/core-strategy/Strategy';

/**
 * Ahead of the rule set's own strategies, which have no priority, and after those of an add-on that gives its own one, so
 *  that a city state still does what the add-on has a city or a unit of its own do.
 */
export const STAY_HOME_PRIORITY = 1000;

/** City states' computer players keep to their city in `game` (`StayHome`). The rule's id starts with `prefix`, the glue package's. */
export const registerStayHome = (game: Game, prefix: string): void => {
  const stayHome = new StayHome(game);

  game.rules.register(
    new PriorityRule(
      `${prefix}:strategy/priority/stay-home`,
      new Criterion(
        // Not as a turn starts: the survey of the world, which has none, comes first.
        (action: PlayerAction, strategy: Strategy): boolean =>
          strategy === stayHome && !(action instanceof BeforeTurn)
      ),
      new Effect((): PriorityValue => new PriorityValue(STAY_HOME_PRIORITY))
    )
  );
  game.strategies.register(stayHome);
};

export default registerStayHome;
