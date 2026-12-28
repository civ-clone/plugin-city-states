import {
  Bomber,
  Caravan,
  Sail,
  Settlers,
  Trireme,
  Warrior,
} from '@civ-clone/civ1-unit/Units';
import {
  addInfluence,
  influenceOf,
  isOnLand,
  standingWith,
  wrong,
} from '@civ-clone/base-city-state-influence/standing';
import {
  register as registerDiplomacy,
  dependenciesOf,
} from '@civ-clone/civ1-diplomacy/registerRules';
import { TOLD_FOR } from '@civ-clone/base-city-state-influence/standing';
import cityMoved from '@civ-clone/civ1-city/Rules/Unit/moved';
import cityTiles from '@civ-clone/civ1-city/Rules/City/tiles';
import registerLand, { isLandOf } from '../registerLand';
import { tileOwners } from '@civ-clone/core-territory/TileOwner';
import City from '@civ-clone/core-city/City';
import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import Client from '@civ-clone/core-client/Client';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import FreeRailroadMove from '@civ-clone/civ1-unit/Rules/FreeRailroadMove';
import Game from '@civ-clone/core-game/Game';
import Generator from '@civ-clone/core-world-generator/Generator';
import { Grassland, Ocean } from '@civ-clone/civ1-world/Terrains';
import Impassable from '@civ-clone/core-world-path/Rules/Impassable';
import Move from '@civ-clone/library-unit/Actions/Move';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import LeaveLand from '@civ-clone/city-states/Strategies/LeaveLand';
import Path from '@civ-clone/core-world-path/Path';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import { Railroad, Road } from '@civ-clone/civ1-world/TileImprovements';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import WorkedTile from '@civ-clone/core-city/WorkedTile';
import World from '@civ-clone/core-world/World';
import { dependenciesFor } from '@civ-clone/base-strategy-ai/lib/Dependencies';
import { atPeace } from '@civ-clone/civ1-diplomacy/lib/standing';
import { cityStates } from '@civ-clone/base-civilizations/roster';
import { expect } from 'chai';
import { makeCityState } from '@civ-clone/base-city-state/cityStateOf';
import registerCityStates from '@civ-clone/city-states/registerCityStates';
import registerInfluence from '@civ-clone/city-states/registerInfluence';
import registerLeaveLand from '../registerLeaveLand';
import { STAY_HOME_PRIORITY } from '../registerStayHome';
import registerRelations from '../registerRelations';
import { register as registerUnits } from '@civ-clone/civ1-unit/registerRules';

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
  registerLand(game);
  // A city stops working a tile another player's unit is on.
  game.rules.register(
    ...cityTiles(),
    ...cityMoved(game.rules, game.workedTiles)
  );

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

describe('A city state’s land', (): void => {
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

      registerLeaveLand(game);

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

  // A strip of land along y = 5, with a way off it at 4,4, which a rival blocks, and another down x = 2.
  const strip = (x: number, y: number): boolean =>
      y === 5 || (x === 4 && y === 4) || (x === 2 && y > 5 && y < 9),
    leaving = ({
      game,
      one,
    }: {
      game: Game;
      one: Player;
    }): { handles(unit: Unit): boolean; attempt(unit: Unit): boolean } => {
      registerLeaveLand(game);

      const leaveLand = game.strategies
        .entries()
        .find(
          (strategy): strategy is LeaveLand => strategy instanceof LeaveLand
        )!;

      return {
        handles: (unit) => leaveLand.handles(new PlayerAction(one, unit)),
        attempt: (unit) => leaveLand.attempt(new PlayerAction(one, unit)),
      };
    };

  it('should be left by another way where the first is blocked, a step a turn or by free railroads', async (): Promise<void> => {
    for (const isFree of [false, true]) {
      const { game, held, land, make, one, theirs, world } = await start(strip),
        rival = game.players.entries().find((p) => ![one, held].includes(p))!,
        guard = new Warrior(
          null,
          rival,
          world.get(4, 4),
          game.rules,
          game.transports
        ),
        warrior = make(Warrior, land),
        { attempt, handles } = leaving({ game, one });

      if (!game.units.includes(guard)) {
        game.units.register(guard);
      }

      if (isFree) {
        [land, world.get(3, 5), world.get(2, 6), world.get(2, 7)].forEach(
          (tile) =>
            game.tileImprovements.register(
              new Road(tile, game.rules),
              new Railroad(tile, game.rules)
            )
        );
        game.rules.unregister(...game.rules.get(FreeRailroadMove));
      }

      let turns = 0;

      for (; turns < 12 && handles(warrior); turns++) {
        warrior.setActive(true);
        warrior.moves().set(1);
        expect(attempt(warrior)).to.be.true;
      }

      expect(isLandOf(game, one, held, warrior.tile())).to.be.false;
      expect(turns).to.be.lessThan(isFree ? 2 : 8);
      expect(theirs).not.to.equal(warrior.tile());
    }
  });

  it('should leave soldiers with no way off to rest, and a person’s to them', async (): Promise<void> => {
    // An island no bigger than the city's land.
    const { game, land, make, one } = await start(
        (x, y) => (y === 5 && x < 4) || (y === 5 && x > 5)
      ),
      warrior = make(Warrior, land),
      { attempt, handles } = leaving({ game, one });

    expect(handles(warrior)).to.be.true;
    expect(attempt(warrior)).to.be.false;
    expect(warrior.tile()).to.equal(land);
    warrior.setActive(false);
    game.strategies
      .entries()
      .find((strategy) => strategy instanceof LeaveLand)!
      .attempt(new BeforeTurn(one, one));
    expect(warrior.active()).to.be.false;

    game.clients.register(new Client(one));
    expect(handles(warrior)).to.be.false;
  });

  it('should not be left by a ship for the open sea, where it could be lost', async (): Promise<void> => {
    const { game, held, make, one, world } = await start((x, y) => y === 5),
      [city] = game.cities.getByPlayer(held),
      ship = make(Trireme, world.get(1, 6)),
      { attempt } = leaving({ game, one });

    [8, 9, 0, 1, 2, 3, 4].forEach((x) =>
      [6, 7, 8].forEach((y) =>
        game.extension(tileOwners).claim(world.get(x, y), city)
      )
    );
    ship.moves().set(ship.movement().value());
    attempt(ship);
    expect(ship.destroyed()).to.be.false;
    expect(ship.tile().isCoast()).to.be.true;
  });

  it('should be left by a ship along the coast, where the way it first tries is over the open sea', async (): Promise<void> => {
    // Land, coast and open sea that's theirs, and sea that isn't.
    const map = [
        'c.c#co.occ',
        '.occcoooc#',
        'coooooooc#',
        'coooooooc#',
        '.ccccccccc',
        'c###cc##co',
        'cccccc.cco',
        'cccooooo.o',
        'c#cooooooc',
        '#ccccooooc',
      ],
      at = (x: number, y: number): string => map[y][x],
      { game, held, make, one, world } = await start(
        (x, y) => at(x, y) === '#'
      ),
      [city] = game.cities.getByPlayer(held),
      ship = make(Trireme, world.get(4, 0)),
      { attempt, handles } = leaving({ game, one });

    world
      .entries()
      .filter(
        (tile) =>
          at(tile.x(), tile.y()) !== '.' && game.cities.getByTile(tile) === null
      )
      .forEach((tile) => game.extension(tileOwners).claim(tile, city));

    let turns = 0;

    for (; turns < 10 && handles(ship); turns++) {
      game.turn.increment();
      ship.setActive(true);
      ship.moves().set(ship.movement().value());
      attempt(ship);
      expect(ship.destroyed()).to.be.false;
    }

    expect(turns).to.be.lessThan(10);
  });

  it('should be left before a computer player’s other plans for its soldiers', async (): Promise<void> => {
    const { game, one } = await start();

    leaving({ game, one });

    const leaveLand = game.strategies
      .entries()
      .find((strategy) => strategy instanceof LeaveLand)!;

    expect(
      [
        new PlayerAction(one, Object.create(Unit.prototype)),
        new BeforeTurn(one, one),
      ].map((action) => leaveLand.priority(action).value())
    ).to.eql([STAY_HOME_PRIORITY, Infinity]);
  });

  it('should be nothing to aircraft', async (): Promise<void> => {
    const { edge, game, held, make, one } = await start();

    make(Bomber, edge);
    expect(isOnLand(game, one, held)).to.be.false;
  });

  it('should leave another civilization’s as it was', async (): Promise<void> => {
    const { game, make, names, one, theirs } = await start(),
      rival = game.workedTiles.getByTile(theirs)!.city().player(),
      { makePeace } = await import('@civ-clone/civ1-diplomacy/lib/declareWar');

    makePeace(dependenciesOf(game), one, rival);
    expect(names(make(Settlers, theirs.getNeighbour('e')), theirs)).to.include(
      'SneakMove'
    );
  });

  it('should cost influence each turn that ends with soldiers there, once however many, and nothing for the rest', async (): Promise<void> => {
    const { edge, game, go, held, land, make, one, outside, turn } =
        await start(),
      settlers = make(Settlers, outside),
      warrior = make(Warrior, outside);

    addInfluence(game, one, held, 29);
    expect(turn()).to.equal(28);
    go(settlers, edge);
    make(Caravan, edge);
    expect(turn()).to.equal(27);
    go(warrior, edge);
    expect(turn()).to.equal(14);
    go(warrior, land);
    // Its city can't work the tile while they're there, but it's its land still.
    expect(game.workedTiles.getByTile(land)).to.be.null;
    expect(turn()).to.equal(1);
    make(Warrior, land);
    expect(turn()).to.equal(-10);
    addInfluence(game, one, held, 49);
    expect(standingWith(game, one, held)).to.equal('friend');
    expect(turn()).to.equal(38);
  });

  it('should take influence below 0, but no lower than −59, with its peace unbroken', async (): Promise<void> => {
    const { edge, game, go, held, make, one, outside, turn } = await start();

    go(make(Warrior, outside), edge);
    // It fades back towards 0 all the while.
    expect([turn(), turn(), turn(), turn(), turn()]).to.eql([
      -11, -22, -33, -44, -55,
    ]);
    expect(Math.min(turn(), turn(), turn())).to.equal(-58);
    expect(atPeace(dependenciesOf(game), one, held)).to.be.true;
  });

  it('should count soldiers aboard a ship that can’t attack', async (): Promise<void> => {
    const { edge, game, go, held, make, one, outside, told } = await start(),
      ship = make(Sail, outside) as Unit & { stow(unit: Unit): boolean };

    ship.attack = (() => ({ value: () => 0 })) as unknown as Unit['attack'];

    const arrive = (): number => {
      game.rules.process(
        Moved,
        ship,
        new Move(outside, edge, ship, game.rules)
      );

      return told.length;
    };

    ship.setTile(edge);
    expect(arrive()).to.equal(0);
    ship.stow(make(Settlers, edge));
    expect(arrive()).to.equal(0);
    ship.stow(make(Warrior, edge));
    expect(arrive()).to.equal(1);
    expect(isOnLand(game, one, held)).to.be.true;
  });

  it('should be what its city could work, but for what one of theirs could, or what it holds where there are borders', async (): Promise<void> => {
    const { edge, game, held, land, one, outside } = await start(),
      [city] = game.cities.getByPlayer(held);

    const isLand = (...tiles: Tile[]): boolean[] =>
      tiles.map((tile) => isLandOf(game, one, held, tile));

    expect(isLand(city.tile(), land, edge, outside)).to.eql([
      true,
      true,
      true,
      false,
    ]);

    // Another's city could work it.
    const theirs = new City(
      game.cities
        .entries()
        .map((other) => other.player())
        .find((player) => ![one, held].includes(player))!,
      game.cities.getByPlayer(held)[0].tile().getNeighbour('s'),
      'Theirs',
      game.rules
    );

    if (!game.cities.includes(theirs)) {
      game.cities.register(theirs);
    }

    expect(theirs.tiles().includes(edge)).to.be.true;
    expect(isLand(edge)).to.eql([false]);
    theirs.destroyed = () => true;
    expect(isLand(edge)).to.eql([true]);

    const ours = new City(one, outside, 'Ours', game.rules);

    if (!game.cities.includes(ours)) {
      game.cities.register(ours);
    }

    expect(isLand(city.tile(), edge)).to.eql([true, false]);

    game.extension(tileOwners).claim(edge, city);
    expect(isLand(land, edge)).to.eql([false, true]);
  });

  it('should be told of as they get there, but not to friends, in a war, or again soon after', async (): Promise<void> => {
    const { edge, game, go, held, make, one, outside, told } = await start(),
      warrior = make(Warrior, outside),
      visit = (): number => {
        go(warrior, edge);
        go(warrior, outside);

        return told.length;
      },
      wait = (): void => {
        for (let turn = 0; turn < TOLD_FOR; turn++) {
          game.turn.increment();
        }
      };

    addInfluence(game, one, held, 30);
    expect(visit()).to.equal(0);
    addInfluence(game, one, held, -10);
    expect(visit()).to.equal(1);
    expect(told[0]).to.eql([one, held, 12]);
    expect(influenceOf(game, one, held)).to.equal(20);
    expect(visit()).to.equal(1);
    wait();
    expect(visit()).to.equal(2);
    wait();
    wrong(game, one, held);
    expect(visit()).to.equal(2);
  });

  it('should be told of once they meet, where they were there before', async (): Promise<void> => {
    const { edge, game, go, held, land, make, one, outside, told, turn } =
        await start(),
      warrior = make(Warrior, outside),
      contacts = game.interactions
        .getByPlayers(one, held)
        .filter((interaction) => interaction instanceof Contact);

    game.interactions.unregister(...contacts);
    go(warrior, edge);
    expect([turn(), told.length]).to.eql([0, 0]);
    game.interactions.register(...contacts);
    go(warrior, land);
    expect([influenceOf(game, one, held), told.length]).to.eql([0, 1]);
    expect(turn()).to.equal(-11);
  });
});
