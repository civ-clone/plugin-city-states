import {
  DevelopmentScale,
  MilitarismScale,
} from '@civ-clone/core-civilization/LeaderScale';
import {
  LuxuriesCityState,
  ProductionCityState,
  ScienceCityState,
} from './CityStateTypes';
import { CityStateTypeClass } from '@civ-clone/base-city-state-influence/CityStateType';
import CityStateTypeWorth from './Rules/CityStateTypeWorth';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import SendGifts from './Strategies/SendGifts';
import { ownTypes } from './registerInfluence';
import { playerPlace } from '@civ-clone/base-leader-personality/lib/playerPlace';

/**
 * Computer players court city states in `game` (`SendGifts`). A leader who develops the cities it has wants Science and
 *  Production more than most, a militaristic one Production, and anyone with many cities to keep happy Luxuries.
 */
export const registerStrategies = (game: Game): void => {
  const worth = (
    id: string,
    types: CityStateTypeClass[],
    value: (player: Player) => number
  ): CityStateTypeWorth =>
    new CityStateTypeWorth(
      `city-states:type-worth/${id}`,
      new Criterion((Type: CityStateTypeClass): boolean =>
        types.includes(Type)
      ),
      new Effect((Type: CityStateTypeClass, player: Player): number =>
        value(player)
      )
    );

  game.rules.register(
    worth('own', ownTypes, () => 1),
    worth(
      'developer',
      [ScienceCityState, ProductionCityState],
      (player) =>
        Math.max(0, -playerPlace(game.traits, player, DevelopmentScale)) / 2
    ),
    worth(
      'militaristic',
      [ProductionCityState],
      (player) =>
        Math.max(0, playerPlace(game.traits, player, MilitarismScale)) / 2
    ),
    worth('many-cities', [LuxuriesCityState], (player) =>
      Math.min(1, game.cities.getByPlayer(player).length / 12)
    )
  );
  game.strategies.register(new SendGifts(game));
};

export default registerStrategies;
