import { AGGRESSOR, setFlag } from '@civ-clone/civ2-diplomacy/lib/flags';
import {
  addInfluence,
  atPeaceWith,
  atWarWith,
  giftsFor,
  goldTreasury,
  influenceOf,
  makePeace,
  standingWith,
  turnsToPeace,
} from '@civ-clone/base-city-state-influence/standing';
import {
  activeDeclarations,
  declareWar,
} from '@civ-clone/base-diplomacy/lib/declareWar';
import { atPeace, inContact } from '@civ-clone/civ2-diplomacy/lib/standing';
import {
  register as registerDiplomacy,
  dependenciesOf,
} from '@civ-clone/civ2-diplomacy/registerRules';
import Aggressive from '@civ-clone/base-leader-trait-aggression/Aggression/Aggressive';
import Friendly from '@civ-clone/base-leader-trait-aggression/Aggression/Friendly';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import City from '@civ-clone/core-city/City';
import Client from '@civ-clone/core-client/Client';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import Effect from '@civ-clone/core-rule/Effect';
import EndTreatyTerm from '@civ-clone/base-deal-term-end-treaty/EndTreatyTerm';
import Game from '@civ-clone/core-game/Game';
import Gold from '@civ-clone/base-city-yield-gold/Gold';
import Initiate from '@civ-clone/core-diplomacy/Negotiation/Initiate';
import Leader from '@civ-clone/core-civilization/Leader';
import LandMass from '@civ-clone/core-world/LandMass';
import MayNegotiate from '@civ-clone/library-diplomacy/Rules/Player/MayNegotiate';
import MilitaryStrength from '@civ-clone/core-power/Rules/MilitaryStrength';
import Negotiation from '@civ-clone/core-diplomacy/Negotiation';
import Peace from '@civ-clone/base-diplomacy-declaration-peace/Peace';
import Player from '@civ-clone/core-player/Player';
import PlayerGovernment from '@civ-clone/core-government/PlayerGovernment';
import PlayerTreasury from '@civ-clone/core-treasury/PlayerTreasury';
import Republic from '@civ-clone/base-government-republic/Republic';
import TakeCityState from '@civ-clone/city-states/Strategies/TakeCityState';
import TermValid from '@civ-clone/core-deal/Rules/TermValid';
import Tile from '@civ-clone/core-world/Tile';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import War from '@civ-clone/base-diplomacy-declaration-war/War';
import WarTerm from '@civ-clone/base-deal-term-war/WarTerm';
import { cityStates } from '@civ-clone/base-civilizations/roster';
import { expect } from 'chai';
import { forceWar } from '@civ-clone/civ2-diplomacy/lib/espionage';
import { makeCityState } from '@civ-clone/base-city-state/cityStateOf';
import { meetingOf } from '@civ-clone/civ2-diplomacy/lib/talks';
import registerCityStates from '@civ-clone/city-states/registerCityStates';
import registerInfluence from '@civ-clone/city-states/registerInfluence';
import registerRelations from '../registerRelations';
import { reputation } from '@civ-clone/civ2-diplomacy/lib/relations';

// Two players and two city states, by Civilization II's diplomacy, all with a city on one land mass.
const start = () => {
  const game = new Game(),
    tiles: Tile[] = [],
    player = (): Player => {
      const one = new Player(game.rules),
        [CivilizationType] = cityStates[game.players.length],
        tile = Object.assign(Object.create(Tile.prototype), {
          distanceFrom: () => 5,
          getNeighbours: () => [],
          isWater: () => false,
        }) as Tile;

      one.setCivilization(
        new CivilizationType(game.attributes, game.cityNames)
      );
      game.players.register(one);
      game.playerTreasuries.register(
        new PlayerTreasury(one, Gold, game.cityBuilds, game.rules)
      );
      game.cities.register(
        Object.assign(Object.create(City.prototype), {
          destroyed: () => false,
          id: () => one.id(),
          keys: () => [],
          originalPlayer: () => one,
          player: () => one,
          tile: () => tile,
        })
      );
      tiles.push(tile);

      return one;
    },
    meet = (...players: Player[]): void =>
      game.interactions.register(
        new Contact(...players, game.rules, game.turn)
      );

  registerDiplomacy(game);
  registerCityStates(game);
  registerInfluence(game);
  registerRelations(game);

  const [one, other, held, second] = [player(), player(), player(), player()];

  game.landMasses.register(new LandMass(tiles));
  [held, second].forEach((cityState) => makeCityState(game, cityState));

  return {
    dependencies: dependenciesOf(game),
    game,
    held,
    meet,
    one,
    other,
    second,
    wars: (a: Player, b: Player): number =>
      activeDeclarations(dependenciesOf(game), War, a, b).length,
  };
};

describe('War and peace with a city state, in Civilization II', (): void => {
  it('should begin at peace, two city states included, where two others are only in contact', (): void => {
    const { dependencies, game, held, meet, one, other, second } = start();

    meet(one, held);
    meet(held, second);
    meet(one, other);

    expect(atPeace(dependencies, one, held)).to.be.true;
    expect(atPeace(dependencies, held, second)).to.be.true;
    expect(atPeace(dependencies, one, other)).to.be.false;
    expect(giftsFor(game, one, held)).to.have.lengthOf(3);
  });

  it('should last as turns pass, with contact kept and no one’s talks, as two others’ contact lapses', (): void => {
    const { dependencies, game, held, meet, one, other, second } = start();

    [one, other, held, second].forEach((player) =>
      game.clients.register(new AIClient(player))
    );
    meet(one, held);
    meet(other, second);
    meet(held, second);
    meet(one, other);
    addInfluence(game, one, held, 100);

    for (let turn = 0; turn < 120; turn++) {
      game.turn.increment();
      [one, other, held, second].forEach((player) =>
        game.rules.process(TurnStart, player)
      );
    }

    [
      [one, held],
      [other, second],
      [held, second],
    ].forEach(([a, b]) => {
      expect(inContact(dependencies, a, b)).to.be.true;
      expect(atPeace(dependencies, a, b)).to.be.true;
    });
    expect(inContact(dependencies, one, other)).to.be.false;
    // Met once, it had its presents to give once.
    expect(goldTreasury(game, one)!.value()).to.equal(45);
  });

  it('should be broken by a player at the cost of their reputation, last until they stop, and be made again', (): void => {
    const { dependencies, game, held, meet, one, second, wars } = start();

    game.clients.register(new Client(one));
    [held, second].forEach((cityState) => {
      meet(one, cityState);
      addInfluence(game, one, cityState, 40);
    });

    const before = reputation(dependencies).get(one);

    forceWar(dependencies, one, held);

    expect(atWarWith(game, one, held)).to.be.true;
    expect(wars(one, held)).to.equal(1);
    expect(atPeace(dependencies, one, held)).to.be.false;
    expect(influenceOf(game, one, held)).to.equal(-60);
    expect(influenceOf(game, one, second)).to.equal(30);
    expect(reputation(dependencies).get(one)).not.to.equal(before);
    expect(giftsFor(game, one, held)).to.eql([]);

    // Turns passing make no peace by themselves.
    for (let turn = 0; turn < 10; turn++) {
      expect(makePeace(game, one, held)).to.be.false;
      game.turn.increment();
      game.rules.process(TurnStart, one);
    }

    expect(atPeace(dependencies, one, held)).to.be.false;
    expect(turnsToPeace(game, one, held)).to.equal(0);
    expect(makePeace(game, one, held)).to.be.true;
    expect(atPeaceWith(game, one, held)).to.be.true;
    // No war is left behind it, to be there still if it ended.
    expect(wars(one, held)).to.equal(0);
  });

  it('should never be broken by the city state, nor a war left behind it once a turn starts', (): void => {
    const { dependencies, game, held, meet, one, second, wars } = start();

    meet(one, held);
    meet(held, second);
    addInfluence(game, one, held, 40);
    forceWar(dependencies, held, one);
    declareWar(dependencies, held, second);

    expect(atPeaceWith(game, one, held)).to.be.true;
    expect(atPeace(dependencies, held, second)).to.be.true;
    [one, second].forEach((player) => game.rules.process(TurnStart, player));
    expect(wars(one, held)).to.equal(0);
    expect(wars(held, second)).to.equal(0);
    expect(standingWith(game, one, held)).to.equal('friend');
  });
});

describe('Talks, in Civilization II', (): void => {
  it('should end as they begin with a city state, whoever opens them, with no meeting', (): void => {
    const { game, held, meet, one, other } = start(),
      told: Player[][] = [],
      begin = (...players: Player[]): Negotiation => {
        const negotiation = new Negotiation(...players, game.rules);

        negotiation.proceed(new Initiate(players[0], negotiation, game.rules));

        return negotiation;
      };

    game.clients.register(
      new Client(one),
      new AIClient(other),
      new AIClient(held)
    );
    game.engine.on('city-state:no-talks', (...players: Player[]) =>
      told.push(players)
    );
    [held, other].forEach((met) => meet(one, met));

    [begin(one, held), begin(held, one)].forEach((negotiation) => {
      expect(negotiation.terminated()).to.be.true;
      expect(meetingOf(negotiation)).to.equal(null);
    });
    expect(told).to.eql([
      [one, held],
      [one, held],
    ]);
    expect(meetingOf(begin(one, other))).not.to.equal(null);
    expect(told).to.have.lengthOf(2);
    expect(game.rules.process(MayNegotiate, one, held)).to.include(false);
  });

  it('should not end a computer player’s peace with a city state it’s a friend of, nor hire it to attack one', (): void => {
    const { game, held, meet, one, other } = start(),
      refused = (): boolean[] =>
        [
          new EndTreatyTerm(one, other, held, Peace),
          new WarTerm(one, other, held),
        ].map((term) =>
          (game.rules.process(TermValid, term) as boolean[]).includes(false)
        );

    meet(one, held);
    meet(one, other);

    const before = refused();

    addInfluence(game, one, held, 40);
    expect(refused()).to.eql([true, true]);

    // A person's peace is theirs to end.
    game.clients.register(new Client(one));
    expect(refused()).to.eql(before);
    expect(before[0]).to.be.false;
  });
});

describe('A computer player’s war on a city state, in Civilization II', (): void => {
  class Warlike extends Leader {}
  class Peaceable extends Leader {}

  const lead = (LeaderType: typeof Leader, government?: typeof Republic) => {
    const setting = start(),
      { dependencies, game, held, meet, one } = setting,
      told: Player[][] = [];

    game.traits.register(new Aggressive(Warlike), new Friendly(Peaceable));
    one.civilization().setLeader(new LeaderType());
    // Far the stronger, with nothing to fear.
    game.rules.register(
      new MilitaryStrength(
        new Effect((unit: Unit) =>
          unit.player() === one
            ? { attack: 20, defence: 20 }
            : { attack: 1, defence: 1 }
        )
      )
    );
    [one, held].forEach((player) =>
      game.units.register(
        Object.assign(Object.create(Unit.prototype), {
          hasTrait: () => false,
          id: () => player.id(),
          player: () => player,
        })
      )
    );
    game.clients.register(new AIClient(one), new AIClient(held));

    if (government) {
      const playerGovernment = new PlayerGovernment(one, game.rules);

      playerGovernment.set(new government());
      game.playerGovernments.register(playerGovernment);
    }

    game.engine.on(
      'civ2-diplomacy:computers-went-to-war',
      (...players: Player[]) => told.push(players)
    );
    (game as unknown as { rng: () => number }).rng = () => 0;
    setFlag(dependencies, one, held, AGGRESSOR);
    meet(one, held);
    game.strategies
      .entries()
      .find((strategy) => strategy instanceof TakeCityState)!
      .attempt(new BeforeTurn(one, one));

    return { ...setting, told };
  };

  it('should be begun by an aggressive leader, with word of it, at no cost to its reputation', (): void => {
    const { dependencies, game, held, one, told, wars } = lead(Warlike);

    expect(atWarWith(game, one, held)).to.be.true;
    expect(wars(one, held)).to.equal(1);
    expect(told).to.eql([[one, held]]);
    expect(reputation(dependencies).get(one)).to.equal(
      reputation(dependencies).get(held)
    );
  });

  it('should not be begun by a friendly one, nor under a Senate', (): void => {
    [lead(Peaceable), lead(Warlike, Republic)].forEach(
      ({ game, held, one, told }) => {
        expect(atWarWith(game, one, held)).to.be.false;
        expect(atPeaceWith(game, one, held)).to.be.true;
        expect(told).to.eql([]);
      }
    );
  });
});
