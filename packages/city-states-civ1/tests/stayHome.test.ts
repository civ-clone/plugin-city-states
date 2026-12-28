import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import City from '@civ-clone/core-city/City';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import StayHome from '@civ-clone/city-states/Strategies/StayHome';
import { STRANDED_TURNS } from '@civ-clone/city-states/lib/atHome';
import Terraforms from '@civ-clone/base-unit-trait-terraforms/Terraforms';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { dependenciesFor } from '@civ-clone/base-strategy-ai/lib/Dependencies';
import { expect } from 'chai';
import { makeCityState } from '@civ-clone/base-city-state/cityStateOf';
import registerCityStates from '@civ-clone/city-states/registerCityStates';
import registerStayHome, { STAY_HOME_PRIORITY } from '../registerStayHome';

// The action is looked up by its class's name.
class Disband {}

// The games it plays are web-renderer's cityStateInfluence suite's: here, which choices it takes.
const start = () => {
  const game = new Game(),
    [cityState, other] = [1, 2].map((): Player => {
      const player = new Player(game.rules);

      game.players.register(player);

      return player;
    }),
    found = (player: Player, tiles: Tile[] = []): City => {
      const city = Object.assign(Object.create(City.prototype), {
        destroyed: () => false,
        id: () => player.id(),
        keys: () => [],
        player: () => player,
        tile: () => tiles[0] ?? null,
        tiles: () => tiles,
      }) as City;

      game.cities.register(city);

      return city;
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

  it('should found no more once a city loses a worker it can’t support, until it’s larger than when it built it', (): void => {
    const { cityState, found, game, other, stayHome } = start(),
      [city, theirs] = [cityState, other].map((player) => found(player)),
      settlers = Object.assign(Object.create(Unit.prototype), {
        hasTrait: (TraitType: unknown) => TraitType === Terraforms,
      }) as Unit;
    let size = 2;

    game.cityGrowth.getByCity = () =>
      ({ size: () => size } as ReturnType<Game['cityGrowth']['getByCity']>);

    [city, theirs].forEach((each) =>
      game.engine.emit('city:building-complete', { city: () => each }, settlers)
    );
    expect(stayHome.canFound(city)).to.be.true;

    // It took a citizen, and the city grew again before the worker was lost.
    [city, theirs].forEach((each) =>
      game.engine.emit('unit:unsupported', each, settlers)
    );
    expect(stayHome.canFound(city)).to.be.false;
    expect(stayHome.canFound(theirs)).to.be.true;
    size = 3;
    expect(stayHome.canFound(city)).to.be.true;
  });

  it('should disband a soldier that comes to no new tile, even one its city works, but not one in the city', async (): Promise<void> => {
    const { cityState, found, game, stayHome } = start(),
      [home, near, far, further] = [0, 1, 2, 3].map(
        () => Object.create(Tile.prototype) as Tile
      ),
      disbanded: string[] = [];
    let now = 1;

    found(cityState, [home, near]);
    game.turn.value = () => now;

    // Where each stands on a turn: one guards the city, one is blocked, one walks to and fro, and one is on its way.
    Object.entries({
      guard: () => home,
      blocked: () => near,
      pacing: () => (now % 2 ? far : further),
      walking: (() => {
        const seen = new Map<number, Tile>();

        return () => {
          if (!seen.has(now)) {
            seen.set(now, Object.create(Tile.prototype) as Tile);
          }

          return seen.get(now)!;
        };
      })(),
    }).forEach(([name, tile]) => {
      const unit = Object.assign(Object.create(Unit.prototype), {
        action: () => disbanded.push(name),
        actions: () => [new Disband()],
        active: () => true,
        destroyed: () => disbanded.includes(name),
        hasTrait: (TraitType: unknown) => TraitType !== Terraforms,
        defence: () => ({ value: () => 1 }),
        id: () => name,
        player: () => cityState,
        tile,
      }) as Unit;

      game.units.register(unit);
    });

    const turns = async (count: number): Promise<void> => {
      for (let turn = 0; turn < count; turn++, now++) {
        await stayHome.attempt(new BeforeTurn(cityState, cityState));
      }
    };

    await turns(STRANDED_TURNS);
    expect(disbanded).to.eql([]);
    await turns(2);
    expect(disbanded.sort()).to.eql(['blocked', 'pacing']);
  });
});
