import Build from '@civ-clone/core-city-build/Rules/Build';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import { UnitedNations } from '@civ-clone/civ3/wonder/Wonders';
import { isCityState } from '@civ-clone/base-city-state/cityStateOf';

/** No city state builds the United Nations in `game`: it holds no elections, so nobody could be elected while it had them. */
export const registerBuilds = (game: Game): void =>
  game.rules.register(
    new Build(
      'city-states-civ3:city/build/no-united-nations',
      UnitedNations,
      new Criterion(
        (city: City, Item: unknown): boolean =>
          Item === UnitedNations && isCityState(game, city.player())
      ),
      new Effect((): Criterion => new Criterion((): boolean => false))
    )
  );

export default registerBuilds;
