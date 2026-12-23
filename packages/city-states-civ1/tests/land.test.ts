import { Caravan, Sail, Settlers, Warrior } from '@civ-clone/civ1-unit/Units';
import {
  addInfluence,
  influenceOf,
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
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import Game from '@civ-clone/core-game/Game';
import Generator from '@civ-clone/core-world-generator/Generator';
import { Grassland } from '@civ-clone/civ1-world/Terrains';
import Impassable from '@civ-clone/core-world-path/Rules/Impassable';
import Player from '@civ-clone/core-player/Player';
import { Road } from '@civ-clone/civ1-world/TileImprovements';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import WorkedTile from '@civ-clone/core-city/WorkedTile';
import World from '@civ-clone/core-world/World';
import { atPeace } from '@civ-clone/civ1-diplomacy/lib/standing';
import { cityStates } from '@civ-clone/base-civilizations/roster';
import { expect } from 'chai';
import { makeCityState } from '@civ-clone/base-city-state/cityStateOf';
import registerCityStates from '@civ-clone/city-states/registerCityStates';
import registerInfluence from '@civ-clone/city-states/registerInfluence';
import registerRelations from '../registerRelations';
import { register as registerUnits } from '@civ-clone/civ1-unit/registerRules';

class Plain extends Generator {
  async generate(): Promise<Terrain[]> {
    return new Array(this.height() * this.width())
      .fill(0)
      .map((): Terrain => new Grassland());
  }
}

// A player who has met a city state, and another civilization, each of which works a tile with a Road: `land`, `theirs`.
const start = async () => {
  const game = new Game();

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

  const world = await new World(
      new Plain(10, 10),
      game.rules,
      game.landMasses
    ).build(),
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
  it('should be open to a unit that can’t attack, but not to soldiers', async (): Promise<void> => {
    const { beside, game, held, land, make, names, one } = await start(),
      isKeptOff = (unit: Unit): boolean =>
        game.rules
          .process(Impassable, unit, land, beside)
          .some((answer) => answer);

    expect(names(make(Settlers, beside), land)).to.eql(['Move']);
    expect(names(make(Caravan, beside), land)).to.eql(['Move']);
    expect(names(make(Warrior, beside), land)).to.include('SneakMove');
    expect(isKeptOff(make(Settlers, beside))).to.be.false;
    expect(isKeptOff(make(Warrior, beside))).to.be.true;
    expect(atPeace(dependenciesOf(game), one, held)).to.be.true;
  });

  it('should be closed to a ship with soldiers aboard, where its borders reach the sea', async (): Promise<void> => {
    const { beside, game, held, land, make } = await start(),
      { mayEnterLand } = await import(
        '@civ-clone/base-diplomacy/lib/mayEnterLand'
      ),
      ship = make(Sail, beside) as Unit & { stow(unit: Unit): boolean },
      mayEnter = (): boolean =>
        mayEnterLand({ ruleRegistry: game.rules }, ship, land, held);

    // A Sail can attack.
    expect(mayEnter()).to.be.false;

    ship.attack = (() => ({ value: () => 0 })) as unknown as Unit['attack'];
    expect(mayEnter()).to.be.true;
    ship.stow(make(Settlers, beside));
    expect(mayEnter()).to.be.true;
    ship.stow(make(Warrior, beside));
    expect(mayEnter()).to.be.false;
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

  it('should cost influence each turn that ends there, once however many units', async (): Promise<void> => {
    const { edge, game, go, held, land, make, one, outside, turn } =
        await start(),
      settlers = make(Settlers, outside);

    addInfluence(game, one, held, 20);
    expect(turn()).to.equal(19);
    go(settlers, edge);
    expect(turn()).to.equal(16);
    go(settlers, land);
    // Its city can't work the tile while they're there, but it's its land still.
    expect(game.workedTiles.getByTile(land)).to.be.null;
    expect(turn()).to.equal(13);
    make(Caravan, land);
    expect(turn()).to.equal(10);
    addInfluence(game, one, held, 30);
    expect(standingWith(game, one, held)).to.equal('friend');
    expect(turn()).to.equal(39);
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

    // Another's city works it.
    const [rival] = game.cities
        .entries()
        .filter((other) => ![one, held].includes(other.player())),
      worked = new WorkedTile(edge, rival);

    game.workedTiles.register(worked);
    expect(isLand(edge)).to.eql([false]);
    game.workedTiles.unregister(worked);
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
      settlers = make(Settlers, outside),
      visit = (): number => {
        go(settlers, edge);
        go(settlers, outside);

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
    expect(told[0]).to.eql([one, held, 2]);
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
      settlers = make(Settlers, outside),
      contacts = game.interactions
        .getByPlayers(one, held)
        .filter((interaction) => interaction instanceof Contact);

    game.interactions.unregister(...contacts);
    go(settlers, edge);
    expect([turn(), told.length]).to.eql([0, 0]);
    game.interactions.register(...contacts);
    go(settlers, land);
    expect([influenceOf(game, one, held), told.length]).to.eql([0, 1]);
    expect(turn()).to.equal(-1);
  });

  it('should be told of to no one whose soldiers have just broken its peace there', async (): Promise<void> => {
    const { beside, game, held, land, make, one, told } = await start(),
      warrior = make(Warrior, beside);

    warrior
      .actions(land)
      .find((action) => action.constructor.name === 'SneakMove')!
      .perform();
    expect(warrior.tile()).to.equal(land);
    expect(influenceOf(game, one, held)).to.equal(-60);
    expect(told).to.eql([]);
  });
});
