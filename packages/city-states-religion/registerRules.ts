import {
  FAITH_GIVEN,
  FOUNDER_WORTH,
  SHARED_ALTARS_DRIFT,
  SHARED_ALTARS_WEIGHT,
  SHARED_ALTARS_WEIGHT_MOST,
} from './numbers';
import InfluenceNumber, {
  InfluenceNumberName,
} from '@civ-clone/base-city-state-influence/Rules/InfluenceNumber';
import {
  haveMet,
  standingCityStates,
} from '@civ-clone/base-city-state-influence/standing';
import {
  CityStateTypeClass,
  cityStateTypes,
} from '@civ-clone/base-city-state-influence/CityStateType';
import CityStateTypeWorth from '@civ-clone/city-states/Rules/CityStateTypeWorth';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Faith from '@civ-clone/base-yield-faith/Faith';
import { FaithCityState } from './CityStateTypes';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import { SharedAltarsBelief } from './Beliefs';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { religionBeliefs } from '@civ-clone/core-religion/BeliefRegistry';
import { stateOf } from '@civ-clone/religion/lib/state';
import { yieldBonus } from '@civ-clone/base-city-state-influence/bonuses';

/** What these rules read of a game's religions: Religion's state of the game, or a stand-in for it in a test. */
export type Religions = {
  /** Whether `player` founded a religion. */
  founded(player: Player): boolean;
  /** Whether `player` founded a religion that holds Shared Altars, and `cityState`'s city follows it. */
  sharesAltars(player: Player, cityState: Player): boolean;
};

/** What `game`'s religions are, as Religion's state of the game has them: none, until Religion's rules are in it. */
export const religionsOf = (game: Game): Religions => ({
  founded: (player) => (stateOf(game)?.religionOf(player) ?? null) !== null,
  sharesAltars: (player, cityState) => {
    const state = stateOf(game);

    if (state === null || !state.holdsFor(player, SharedAltarsBelief)) {
      return false;
    }

    const religion = state.religionOf(player);

    return state
      .cities(cityState)
      .some((city) => state.majority(city) === religion);
  },
});

/**
 * City states and Religion together in `game`:
 *  - a Faith type of city state, which gives its friends and its ally faith in their capital, as Science gives research;
 *  - the Shared Altars founder belief: the founder's influence with each city state following the religion fades half as
 *    fast. How fast it comes back from below 0 is as ever.
 * The belief is offered after Religion's own. A computer player wants it more the more city states it has met.
 */
export const register = (
  game: Game,
  religions: Religions = religionsOf(game)
): void => {
  game.classes.register(FaithCityState, SharedAltarsBelief);
  game.extension(cityStateTypes).register(FaithCityState);
  game.extension(religionBeliefs).register(SharedAltarsBelief);

  stateOf(game)?.weigh(SharedAltarsBelief, (player: Player): number =>
    Math.min(
      SHARED_ALTARS_WEIGHT_MOST,
      SHARED_ALTARS_WEIGHT *
        standingCityStates(game).filter((cityState) =>
          haveMet(game, player, cityState)
        ).length
    )
  );

  game.rules.register(
    ...yieldBonus(game, FaithCityState, Faith, {
      ...FAITH_GIVEN,
      cities: { kind: 'capital' },
    }),
    new CityStateTypeWorth(
      'city-states-religion:type-worth/faith',
      new Criterion(
        (Type: CityStateTypeClass): boolean => Type === FaithCityState
      ),
      new Effect(
        (_: CityStateTypeClass, player: Player): number =>
          1 + (religions.founded(player) ? FOUNDER_WORTH : 0)
      )
    ),
    new InfluenceNumber(
      'city-states-religion:influence/shared-altars',
      new Criterion((asked: InfluenceNumberName): boolean => asked === 'drift'),
      new Criterion(
        (_: InfluenceNumberName, player: Player, cityState: Player): boolean =>
          religions.sharesAltars(player, cityState)
      ),
      new Effect((): number => -SHARED_ALTARS_DRIFT)
    )
  );
};

// The plugin loader imports this for its side effects, once both add-ons are in the game.
register(defaultGame);

export default register;
