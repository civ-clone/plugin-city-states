import {
  addInfluence,
  giftsFor,
  influenceChange,
  influenceOf,
  standingWith,
} from '@civ-clone/base-city-state-influence/standing';
import { FAITH_GIVEN, FOUNDER_WORTH, SHARED_ALTARS_WEIGHT } from '../numbers';
import HeldBelief, { heldBeliefs } from '@civ-clone/core-religion/HeldBelief';
import {
  chooseType,
  dealTypes,
  typeOf,
} from '@civ-clone/base-city-state-influence/types';
import City from '@civ-clone/core-city/City';
import CityCreated from '@civ-clone/core-city/Rules/Created';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import CityStateTypeWorth from '@civ-clone/city-states/Rules/CityStateTypeWorth';
import Effect from '@civ-clone/core-rule/Effect';
import { FaithCityState } from '../CityStateTypes';
import FoundedReligion, {
  foundedReligions,
} from '@civ-clone/core-religion/FoundedReligion';
import Game from '@civ-clone/core-game/Game';
import Generator from '@civ-clone/core-world-generator/Generator';
import { Land } from '@civ-clone/core-terrain/Types';
import Player from '@civ-clone/core-player/Player';
import Religion from '@civ-clone/core-religion/Religion';
import { SharedAltarsBelief } from '../Beliefs';
import Terrain from '@civ-clone/core-terrain/Terrain';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import World from '@civ-clone/core-world/World';
import { cityStateTypes } from '@civ-clone/base-city-state-influence/CityStateType';
import { expect } from 'chai';
import { gifts } from '@civ-clone/city-states/numbers';
import makeContact from '@civ-clone/base-diplomacy-interaction-contact/makeContact';
import { makeCityState } from '@civ-clone/base-city-state/cityStateOf';
import register from '../registerRules';
import registerFaith from '@civ-clone/base-yield-faith/registerRules';
import registerInfluence from '@civ-clone/city-states/registerInfluence';
import registerReligionRules from '@civ-clone/religion/registerRules';
import { religionBeliefs } from '@civ-clone/core-religion/BeliefRegistry';
import { stateOf } from '@civ-clone/religion/lib/state';

class Plains extends Land {}

class PlainsGenerator extends Generator {
  async generate(): Promise<Terrain[]> {
    return new Array(this.height() * this.width())
      .fill(0)
      .map((): Terrain => new Plains());
  }
}

class TestReligion extends Religion {}

// Religion's and the City states add-on's own rules, with a founder, whose religion only their own city follows yet, and a
//  Faith city state they've met.
const setUp = async () => {
  const game = new Game();

  registerFaith(game);
  registerReligionRules(game);
  registerInfluence(game);
  register(game);
  game.rules.register(
    new CityCreated(
      new Effect((city: City): void => {
        game.cities.register(city);
        game.cityGrowth.register(new CityGrowth(city, game.rules));
      })
    )
  );

  const world = await new World(
      new PlainsGenerator(16, 16),
      game.rules,
      game.landMasses
    ).build(),
    [founder, cityState] = [1, 2].map((): Player => {
      const player = new Player(game.rules);

      game.players.register(player);

      return player;
    });

  makeCityState(game, cityState);
  chooseType(game, cityState, FaithCityState);

  const [capital, theirs] = [
      [founder, 3],
      [cityState, 12],
    ].map(
      ([player, at]) =>
        new City(
          player as Player,
          world.get(at as number, at as number),
          'City',
          game.rules,
          game.workedTiles
        )
    ),
    state = stateOf(game)!,
    religions = game.extension(foundedReligions),
    religion = new FoundedReligion(
      TestReligion,
      founder,
      capital,
      1,
      religions
    );

  religions.register(religion);
  makeContact(game.interactions, founder, cityState, game.rules, game.turn);

  return {
    capital,
    cityState,
    convert: () => state.pressures().add(theirs, religion, 1_000_000),
    founder,
    game,
    hold: () => {
      const held = game.extension(heldBeliefs);

      held.register(new HeldBelief(religion, SharedAltarsBelief, held));
    },
    state,
  };
};

describe('City states and Religion together', (): void => {
  it('offers its type and its belief, as classes a save can name', async (): Promise<void> => {
    const { game } = await setUp();

    expect(game.extension(cityStateTypes).entries()).to.include(FaithCityState);
    expect(game.extension(religionBeliefs).entries()).to.include(
      SharedAltarsBelief
    );
    expect(game.classes.get('FaithCityState')).to.equal(FaithCityState);
    expect(game.classes.get('SharedAltarsBelief')).to.equal(SharedAltarsBelief);
  });

  it('deals its type with the others', async (): Promise<void> => {
    const { cityState, game } = await setUp(),
      others = game.extension(cityStateTypes).entries().slice(0, -1);

    // Each of the others is dealt once before a second is given Faith.
    const added = others.map((): Player => {
      const player = new Player(game.rules);

      game.players.register(player);
      makeCityState(game, player);

      return player;
    });

    dealTypes(game);
    expect(typeOf(game, cityState)).to.equal(FaithCityState);
    expect(added.map((player) => typeOf(game, player))).to.have.members(others);
  });

  it('gives its friend’s and its ally’s capital faith, which they gather each turn', async (): Promise<void> => {
    const { cityState, founder, game, state } = await setUp(),
      gathered = (): number => {
        const before = state.store(founder).value();

        game.rules.process(TurnStart, founder);

        return state.store(founder).value() - before;
      },
      alone = gathered();

    addInfluence(game, founder, cityState, 40);
    expect(standingWith(game, founder, cityState)).to.equal('friend');
    expect(gathered() - alone).to.equal(FAITH_GIVEN.friend);

    addInfluence(game, founder, cityState, 40);
    expect(standingWith(game, founder, cityState)).to.equal('ally');
    expect(gathered() - alone).to.equal(FAITH_GIVEN.ally);
  });

  it('fades influence half as fast only where the founder holds Shared Altars and the city state follows their religion', async (): Promise<void> => {
    const { cityState, convert, founder, game, hold } = await setUp(),
      change = (): number => influenceChange(game, founder, cityState);

    addInfluence(game, founder, cityState, 50);
    expect(change()).to.equal(-1);

    hold();
    expect(change()).to.equal(-1);

    convert();
    expect(change()).to.equal(-0.5);
    game.rules.process(TurnStart, founder);
    expect(influenceOf(game, founder, cityState)).to.equal(49.5);

    // No slower to be forgiven.
    addInfluence(game, founder, cityState, -60);
    expect(change()).to.equal(1);
  });

  it('fades it as fast as ever for anyone else, and without the belief', async (): Promise<void> => {
    const { cityState, convert, founder, game, hold } = await setUp(),
      other = new Player(game.rules);

    game.players.register(other);
    convert();
    addInfluence(game, founder, cityState, 50);
    addInfluence(game, other, cityState, 50);
    expect(influenceChange(game, founder, cityState)).to.equal(-1);

    hold();
    expect(influenceChange(game, founder, cityState)).to.equal(-0.5);
    expect(influenceChange(game, other, cityState)).to.equal(-1);
  });

  it('has computer players want it more once they found a religion, and the belief more for each city state met', async (): Promise<void> => {
    const { founder, game, state } = await setUp(),
      other = new Player(game.rules),
      worth = (player: Player): number =>
        game.rules
          .process(CityStateTypeWorth, FaithCityState, player)
          .reduce((total: number, value: number) => total + value, 0);

    game.players.register(other);
    expect([worth(founder), worth(other)]).to.eql([1 + FOUNDER_WORTH, 1]);
    expect(
      [founder, other].map((player) =>
        state.beliefWeight(SharedAltarsBelief, player)
      )
    ).to.eql([SHARED_ALTARS_WEIGHT, 0]);
  });

  it('leaves gifts worth as much however much influence there is', async (): Promise<void> => {
    const { cityState, founder, game } = await setUp();

    addInfluence(game, founder, cityState, 400);
    expect(influenceOf(game, founder, cityState)).to.equal(400);
    expect(giftsFor(game, founder, cityState).map(({ worth }) => worth)).to.eql(
      gifts.map(([, worth]) => worth)
    );
  });
});
