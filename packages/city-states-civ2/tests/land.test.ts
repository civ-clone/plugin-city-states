import { Caravan, Settlers, Warrior } from '@civ-clone/civ2-unit/Units';
import {
  addInfluence,
  influenceOf,
} from '@civ-clone/base-city-state-influence/standing';
import {
  register as registerDiplomacy,
  dependenciesOf,
} from '@civ-clone/civ2-diplomacy/registerRules';
import { isLandOf, registerLand } from '@civ-clone/city-states/registerLand';
import { tileOwners } from '@civ-clone/core-territory/TileOwner';
import City from '@civ-clone/core-city/City';
import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import cityTiles from '@civ-clone/civ2-city/Rules/City/tiles';
import Client from '@civ-clone/core-client/Client';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import Game from '@civ-clone/core-game/Game';
import Generator from '@civ-clone/core-world-generator/Generator';
import { Grassland, Ocean } from '@civ-clone/civ2-world/Terrains';
import Impassable from '@civ-clone/core-world-path/Rules/Impassable';
import Move from '@civ-clone/library-unit/Actions/Move';
import LeaveLand from '@civ-clone/city-states/Strategies/LeaveLand';
import Path from '@civ-clone/core-world-path/Path';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import { Road } from '@civ-clone/civ2-world/TileImprovements';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import WorkedTile from '@civ-clone/core-city/WorkedTile';
import World from '@civ-clone/core-world/World';
import { dependenciesFor } from '@civ-clone/base-strategy-ai/lib/Dependencies';
import { atPeace } from '@civ-clone/civ2-diplomacy/lib/standing';
import { cityStates } from '@civ-clone/base-civilizations/roster';
import { expect } from 'chai';
import { makeCityState } from '@civ-clone/base-city-state/cityStateOf';
import registerCityStates from '@civ-clone/city-states/registerCityStates';
import registerInfluence from '@civ-clone/city-states/registerInfluence';
import { registerLeaveLand } from '@civ-clone/city-states/registerLeaveLand';
import registerRelations from '../registerRelations';
import { register as registerUnits } from '@civ-clone/civ2-unit/registerRules';

// Grassland, but for the sea where `isLand` says there's none.
class Plain extends Generator {
  isLand = (x: number, y: number): boolean => true;

  async generate(): Promise<Terrain[]> {
    return new Array(this.height() * this.width())
      .fill(0)
      .map(
        (_: unknown, i: number): Terrain =>
          this.isLand(i % this.width(), Math.floor(i / this.width()))
            ? new Grassland()
            : new Ocean()
      );
  }
}

// A player who has met a city state, and another civilization, each of which works a tile with a Road: `land`, `theirs`.
const start = async (isLand = (x: number, y: number): boolean => true) => {
  const game = new Game(),
    generator = Object.assign(new Plain(10, 10), { isLand });

  registerUnits(game);
  registerDiplomacy(game);
  registerCityStates(game);
  registerInfluence(game);
  registerRelations(game);
  registerLand(game, 'city-states-civ2');
  game.rules.register(...cityTiles());

  const world = await new World(generator, game.rules, game.landMasses).build(),
    [one, held, rival] = cityStates.slice(0, 3).map(([CivilizationType]) => {
      const player = new Player(game.rules);

      player.setCivilization(
        new CivilizationType(game.attributes, game.cityNames)
      );
      game.players.register(player);

      return player;
    }),
    settle = (player: Player, x: number, y: number): Tile => {
      const city = new City(player, world.get(x, y), `${x},${y}`, game.rules),
        tile = world.get(x + 1, y);

      if (!game.cities.includes(city)) {
        game.cities.register(city);
      }

      game.workedTiles.getByCity(city).forEach((worked: WorkedTile) => {
        game.workedTiles.unregister(worked);
      });
      game.workedTiles.register(new WorkedTile(tile, city));
      game.tileImprovements.register(new Road(tile, game.rules));

      return tile;
    },
    make = (UnitType: any, tile: Tile): Unit => {
      const unit = new UnitType(null, one, tile, game.rules, game.transports);

      if (!game.units.includes(unit)) {
        game.units.register(unit);
      }

      unit.moves().set(1);

      return unit;
    },
    told: unknown[][] = [];

  makeCityState(game, held);

  const land = settle(held, 1, 5),
    theirs = settle(rival, 6, 5);

  [held, rival].forEach((player) =>
    game.interactions.register(new Contact(one, player, game.rules, game.turn))
  );
  game.engine.on('city-state:on-land', (...args: unknown[]) => {
    told.push(args);
  });

  const beside = world.get(3, 5),
    // The furthest its city could work, and just past it.
    edge = beside,
    outside = world.get(4, 5),
    names = (unit: Unit, to: Tile): string[] =>
      unit.actions(to).map((action) => action.constructor.name),
    go = (unit: Unit, to: Tile): void => {
      unit.moves().set(1);
      unit
        .actions(to)
        .find((action) => action.constructor.name === 'Move')!
        .perform();
    },
    turn = (): number => {
      game.rules.process(TurnStart, one);

      return influenceOf(game, one, held);
    };

  return {
    world,
    beside,
    edge,
    outside,
    game,
    go,
    held,
    land,
    make,
    names,
    one,
    theirs,
    told,
    turn,
  };
};

describe('A city state’s land, in Civilization II', (): void => {
  it('should be open to every unit, soldiers included, with its peace unbroken', async (): Promise<void> => {
    const { beside, game, go, held, land, make, names, one } = await start(),
      warrior = make(Warrior, beside);

    expect(names(make(Settlers, beside), land)).to.eql(['Move']);
    expect(names(make(Caravan, beside), land)).to.eql(['Move']);
    expect(names(warrior, land)).to.eql(['Move']);
    go(warrior, land);
    expect(warrior.tile()).to.equal(land);
    expect(atPeace(dependenciesOf(game), one, held)).to.be.true;
    expect(influenceOf(game, one, held)).to.equal(0);
    // Pillaging it is another matter.
    warrior.moves().set(1);
    expect(names(warrior, land)).to.include('SneakPillage');
    expect(names(warrior, land)).not.to.include('Pillage');
  });

  it('should be gone round by a computer player’s soldiers while it would cost them', async (): Promise<void> => {
    const { beside, edge, game, held, land, make, one, outside } =
        await start(),
      settlers = make(Settlers, outside),
      warrior = make(Warrior, outside),
      isKeptOff = (unit: Unit, to = edge, from = outside): boolean =>
        game.rules.process(Impassable, unit, to, from).some((answer) => answer);

    expect([settlers, warrior].map((unit) => isKeptOff(unit))).to.eql([
      false,
      true,
    ]);
    // Those there already find their way out, by way of more of it.
    expect(isKeptOff(warrior, land, beside)).to.be.false;
    addInfluence(game, one, held, 30);
    expect(isKeptOff(warrior)).to.be.false;
    addInfluence(game, one, held, -30);
    expect(isKeptOff(warrior)).to.be.true;

    game.clients.register(new Client(one));
    expect(isKeptOff(warrior)).to.be.false;
  });

  it('should be left, in borders or not, by a computer player’s soldiers there', async (): Promise<void> => {
    for (const hasBorders of [false, true]) {
      const { beside, game, held, land, make, one, outside } = await start(),
        [city] = game.cities.getByPlayer(held),
        warrior = make(Warrior, land),
        settlers = make(Settlers, land),
        asleep = make(Warrior, land),
        orders = (unit: Unit): PlayerAction<Unit> =>
          new PlayerAction(one, unit);

      if (hasBorders) {
        [city.tile(), land, beside].forEach((tile) =>
          game.extension(tileOwners).claim(tile, city)
        );
      }

      registerLeaveLand(game, 'city-states-civ2');

      const leaveLand = game.strategies
          .entries()
          .find((strategy) => strategy instanceof LeaveLand)!,
        handled = (unit: Unit): boolean => leaveLand.handles(orders(unit));

      expect([warrior, settlers].map(handled)).to.eql([true, false]);
      asleep.setActive(false);
      leaveLand.attempt(new BeforeTurn(one, one));
      expect(asleep.active()).to.be.true;

      const { unitPathData } =
        dependenciesFor(game).memoryRegistry.memoryFor(one);

      // Wherever it was going.
      unitPathData.set(warrior, new Path(land));

      for (let turns = 0; turns < 5 && handled(warrior); turns++) {
        warrior.setActive(true);
        warrior.moves().set(1);
        expect(leaveLand.attempt(orders(warrior))).to.be.true;
      }

      expect(isLandOf(game, one, held, warrior.tile())).to.be.false;
      expect(warrior.tile()).not.to.equal(land);
      expect(unitPathData.has(warrior)).to.be.false;
      expect(atPeace(dependenciesOf(game), one, held)).to.be.true;
      // Its friends may stay.
      addInfluence(game, one, held, 30);
      expect(handled(asleep)).to.be.false;
      expect(outside.isLand()).to.be.true;
    }
  });
});
