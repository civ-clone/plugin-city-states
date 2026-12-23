import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import City from '@civ-clone/core-city/City';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import StayHome from '../Strategies/StayHome';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { dependenciesFor } from '@civ-clone/base-strategy-ai/lib/Dependencies';
import { expect } from 'chai';
import { makeCityState } from '@civ-clone/base-city-state/cityStateOf';
import registerCityStates from '@civ-clone/city-states/registerCityStates';
import registerStayHome, { STAY_HOME_PRIORITY } from '../registerStayHome';

// The games it plays are web-renderer's cityStateInfluence suite's: here, which choices it takes.
const start = () => {
  const game = new Game(),
    [cityState, other] = [1, 2].map((): Player => {
      const player = new Player(game.rules);

      game.players.register(player);

      return player;
    }),
    found = (player: Player): void => {
      game.cities.register(
        Object.assign(Object.create(City.prototype), {
          destroyed: () => false,
          id: () => player.id(),
          keys: () => [],
          player: () => player,
          tile: () => null,
        })
      );
    };

  registerCityStates(game);
  registerStayHome(game);
  makeCityState(game, cityState);

  const [stayHome] = game.strategies.entries() as StayHome[],
    actions = (player: Player): PlayerAction[] => [
      new BeforeTurn(player, player),
      new PlayerAction(player, Object.create(Unit.prototype)),
      new PlayerAction(player, Object.create(CityBuild.prototype)),
    ];

  return { actions, cityState, found, game, other, stayHome };
};

describe('StayHome', (): void => {
  it('should take a city state’s units and its city’s choices, once it has a city, and no one else’s', (): void => {
    const { actions, cityState, found, other, stayHome } = start(),
      taken = (player: Player): boolean[] =>
        actions(player).map((action) => stayHome.handles(action));

    expect(taken(cityState)).to.eql([false, false, false]);
    [cityState, other].forEach(found);
    expect(taken(cityState)).to.eql([true, true, true]);
    expect(taken(other)).to.eql([false, false, false]);
    expect(stayHome.handles(new PlayerAction(cityState, cityState))).to.be
      .false;
  });

  it('should come before strategies with no priority, but after the survey as a turn starts', (): void => {
    const { actions, cityState, stayHome } = start(),
      [before, unit, build] = actions(cityState).map((action) =>
        stayHome.priority(action).value()
      );

    expect([before, unit, build]).to.eql([
      Infinity,
      STAY_HOME_PRIORITY,
      STAY_HOME_PRIORITY,
    ]);
  });

  it('should forget what the survey found abroad', async (): Promise<void> => {
    const { cityState, found, game, stayHome } = start(),
      { targets } = dependenciesFor(game).memoryRegistry.memoryFor(cityState),
      tile = Object.create(Tile.prototype) as Tile;

    found(cityState);
    Object.values(targets).forEach((tiles: Tile[]) => tiles.push(tile));
    await stayHome.attempt(new BeforeTurn(cityState, cityState));

    const { undefendedCities, ...abroad } = targets;

    expect(undefendedCities).to.eql([tile]);
    Object.values(abroad).forEach((tiles) => expect(tiles).to.eql([]));
  });
});
