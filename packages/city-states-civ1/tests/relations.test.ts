import {
  addInfluence,
  atPeaceWith,
  atWarWith,
  giftsFor,
  giveGift,
  goldTreasury,
  haveMet,
  influenceOf,
  makePeace,
  standingWith,
  turnsToPeace,
} from '@civ-clone/base-city-state-influence/standing';
import {
  chooseType,
  dealTypes,
  typeOf,
} from '@civ-clone/base-city-state-influence/types';
import {
  declareWar,
  activeDeclarations,
  makePeace as signPeace,
} from '@civ-clone/civ1-diplomacy/lib/declareWar';
import {
  register as registerDiplomacy,
  dependenciesOf,
} from '@civ-clone/civ1-diplomacy/registerRules';
import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import City from '@civ-clone/core-city/City';
import Client from '@civ-clone/core-client/Client';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import EndTreatyTerm from '@civ-clone/base-deal-term-end-treaty/EndTreatyTerm';
import Game from '@civ-clone/core-game/Game';
import Gold from '@civ-clone/base-city-yield-gold/Gold';
import Initiate from '@civ-clone/core-diplomacy/Negotiation/Initiate';
import MayNegotiate from '@civ-clone/library-diplomacy/Rules/Player/MayNegotiate';
import MayOpenTalks from '@civ-clone/base-diplomacy/Rules/MayOpenTalks';
import Negotiation from '@civ-clone/core-diplomacy/Negotiation';
import OpenedTalks from '@civ-clone/base-diplomacy/OpenedTalks';
import Peace from '@civ-clone/base-diplomacy-declaration-peace/Peace';
import Player from '@civ-clone/core-player/Player';
import PlayerWorld from '@civ-clone/core-player-world/PlayerWorld';
import PlayerTreasury from '@civ-clone/core-treasury/PlayerTreasury';
import { ScienceCityState } from '@civ-clone/city-states/CityStateTypes';
import SendGifts from '@civ-clone/city-states/Strategies/SendGifts';
import Sighting from '@civ-clone/base-diplomacy-interaction-contact/Sighting';
import TermValid from '@civ-clone/core-deal/Rules/TermValid';
import Tile from '@civ-clone/core-world/Tile';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import VisibilityChanged from '@civ-clone/core-player-world/Rules/Player/VisibilityChanged';
import WarCall from '@civ-clone/civ1-diplomacy/Records/WarCall';
import { atPeace } from '@civ-clone/civ1-diplomacy/lib/standing';
import { cityStates } from '@civ-clone/base-civilizations/roster';
import { expect } from 'chai';
import { makeCityState } from '@civ-clone/base-city-state/cityStateOf';
import { tileOwners } from '@civ-clone/core-territory/TileOwner';
import { ownTypes } from '@civ-clone/city-states/registerInfluence';
import registerInfluence from '@civ-clone/city-states/registerInfluence';
import { Chieftain } from '@civ-clone/civ1-difficulty/Difficulties';
import registerGiftPrice from '../registerGiftPrice';
import registerRelations, { WAR_GOES_ON } from '../registerRelations';
import registerStrategies from '@civ-clone/city-states/registerStrategies';
import registerCityStates from '@civ-clone/city-states/registerCityStates';

const start = () => {
  const game = new Game(),
    player = (): Player => {
      const one = new Player(game.rules),
        [CivilizationType] = cityStates[game.players.length];

      one.setCivilization(
        new CivilizationType(game.attributes, game.cityNames)
      );

      game.players.register(one);
      game.playerTreasuries.register(
        new PlayerTreasury(one, Gold, game.cityBuilds, game.rules)
      );

      return one;
    },
    meet = (...players: Player[]): void =>
      game.interactions.register(
        new Contact(...players, game.rules, game.turn)
      );

  registerDiplomacy(game);
  registerCityStates(game);
  registerInfluence(game);
  registerStrategies(game);
  registerRelations(game);

  const [one, other, held, second] = [player(), player(), player(), player()];

  // As much of a city as standing, and seeing it, asks for.
  const settle = (player: Player): void => {
    const tile = {} as Tile;

    game.cities.register(
      Object.assign(Object.create(City.prototype), {
        destroyed: () => false,
        id: () => player.id(),
        keys: () => [],
        originalPlayer: () => player,
        player: () => player,
        tile: () => tile,
      })
    );
  };

  [held, second].forEach((cityState) => {
    makeCityState(game, cityState);
    settle(cityState);
  });

  return { game, held, meet, one, other, second, settle };
};

const cityTile = (game: Game, player: Player): Tile =>
  game.cities.getByPlayer(player)[0].tile();

describe('War and peace with a city state', (): void => {
  it('should begin at peace, two city states included', (): void => {
    const { game, held, meet, one, other, second } = start(),
      dependencies = dependenciesOf(game);

    meet(one, held);
    meet(held, second);
    meet(one, other);

    expect(atPeace(dependencies, one, held)).to.be.true;
    expect(atPeace(dependencies, held, second)).to.be.true;
    expect(atPeace(dependencies, one, other)).to.be.false;
    expect(giftsFor(game, one, held)).to.eql([
      { gold: 75, worth: 10 },
      { gold: 150, worth: 22 },
      { gold: 300, worth: 48 },
    ]);
  });

  it('should welcome each player it meets with gold, the first with more', (): void => {
    const { game, held, meet, one, other, second } = start(),
      gold = (): number[] =>
        [one, other, held, second].map((player) =>
          goldTreasury(game, player)!.value()
        );

    meet(held, second);
    game.rules.process(VisibilityChanged, cityTile(game, held), other);
    expect(gold()).to.eql([0, 45, 0, 0]);
    meet(one, held);
    expect(gold()).to.eql([25, 45, 0, 0]);
    // Seen again, it has nothing more for them.
    game.rules.process(VisibilityChanged, cityTile(game, held), other);
    expect(gold()).to.eql([25, 45, 0, 0]);
  });

  // As a shared map shows a player its city, or a ship that passes it.
  it('should be met, and at peace, by a player who sees its city', (): void => {
    const { game, held, one, other, second, settle } = start(),
      told: Player[][] = [],
      see = (seer: Player, seen: Player) =>
        game.rules.process(
          VisibilityChanged,
          game.cities.getByPlayer(seen)[0].tile(),
          seer
        );

    [one, other].forEach(settle);

    game.engine.on('city-state:met', (player: Player, cityState: Player) =>
      told.push([player, cityState])
    );

    see(one, held);
    see(one, held);

    expect(haveMet(game, one, held)).to.be.true;
    expect(atPeaceWith(game, one, held)).to.be.true;
    expect(told).to.eql([[one, held]]);

    // Seeing anyone else's is no meeting, nor is a city state's seeing theirs.
    see(one, other);
    see(second, one);
    see(second, held);

    expect(haveMet(game, one, other)).to.be.false;
    expect(haveMet(game, one, second)).to.be.false;
    expect(haveMet(game, second, held)).to.be.false;
  });

  // With Culture, whose borders reach well past a city.
  it('should be met, and at peace, by a player who sees a tile inside its borders', (): void => {
    const { game, held, one, other, settle } = start(),
      border = (owner: Player): Tile => {
        const tile = {} as Tile;

        game
          .extension(tileOwners)
          .claim(tile, game.cities.getByPlayer(owner)[0]);

        return tile;
      };

    settle(other);

    const land = border(held),
      theirs = border(other);

    game.rules.process(VisibilityChanged, {} as Tile, one);
    game.rules.process(VisibilityChanged, theirs, one);
    expect(haveMet(game, one, held)).to.be.false;

    game.rules.process(VisibilityChanged, land, one);

    expect(haveMet(game, one, held)).to.be.true;
    expect(atPeaceWith(game, one, held)).to.be.true;
    expect(haveMet(game, one, other)).to.be.false;
  });

  it('should be met as a turn starts by a player who knew a tile its borders have grown over', (): void => {
    const { game, held, one, other, second } = start(),
      tile = {} as Tile,
      knows = (player: Player, ...tiles: Tile[]): void =>
        game.playerWorlds.register(
          Object.assign(Object.create(PlayerWorld.prototype), {
            includes: (tile: Tile) => tiles.includes(tile),
            player: () => player,
          })
        );

    knows(one, tile);
    knows(other);
    [one, other].forEach((player) => game.rules.process(TurnStart, player));
    expect(haveMet(game, one, held)).to.be.false;

    game.extension(tileOwners).claim(tile, game.cities.getByPlayer(held)[0]);
    [one, other].forEach((player) => game.rules.process(TurnStart, player));

    expect(haveMet(game, one, held)).to.be.true;
    expect(haveMet(game, one, second)).to.be.false;
    expect(haveMet(game, other, held)).to.be.false;
  });

  it('should not be met once its city is lost', (): void => {
    const { game, held, one } = start();

    game.interactions.register(new Sighting(one, held, game.rules, game.turn));
    game.cities.unregister(...game.cities.getByPlayer(held));
    game.rules.process(TurnStart, one);

    expect(haveMet(game, one, held)).to.be.false;
  });

  it('should be met as a turn starts by a player who saw its city before that was meeting it', (): void => {
    const { game, held, one, other, second } = start();

    game.interactions.register(
      new Sighting(one, held, game.rules, game.turn),
      new Sighting(second, one, game.rules, game.turn)
    );
    game.rules.process(TurnStart, other);
    game.rules.process(TurnStart, second);
    expect(haveMet(game, one, held)).to.be.false;

    game.rules.process(TurnStart, one);

    expect(haveMet(game, one, held)).to.be.true;
    expect(atPeaceWith(game, one, held)).to.be.true;
    expect(haveMet(game, one, second)).to.be.false;
  });

  it('should make peace with those met before it did, as a turn starts', (): void => {
    const { game, held, meet, one } = start(),
      dependencies = dependenciesOf(game),
      peace = () => activeDeclarations(dependencies, Peace, one, held);

    meet(one, held);
    game.interactions.unregister(...peace());
    expect(atPeaceWith(game, one, held)).to.be.false;
    game.rules.process(TurnStart, one);
    expect(peace()).to.have.lengthOf(1);
    game.rules.process(TurnStart, one);
    expect(peace()).to.have.lengthOf(1);
  });

  it('should last until the player breaks it, and be made again once they stop', (): void => {
    const { game, held, meet, one, second } = start(),
      dependencies = dependenciesOf(game);

    [held, second].forEach((cityState) => {
      meet(one, cityState);
      addInfluence(game, one, cityState, 40);
    });
    declareWar(dependencies, one, held);

    expect(atWarWith(game, one, held)).to.be.true;
    expect(influenceOf(game, one, held)).to.equal(-60);
    expect(influenceOf(game, one, second)).to.equal(30);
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

    // A second war is as wrong as the first.
    declareWar(dependencies, one, held);
    expect(atWarWith(game, one, held)).to.be.true;
    expect(influenceOf(game, one, second)).to.equal(10);
  });

  it('should never be broken by the city state', (): void => {
    const { game, held, meet, one, second } = start(),
      dependencies = dependenciesOf(game);

    meet(one, held);
    meet(held, second);
    addInfluence(game, one, held, 40);
    declareWar(dependencies, held, one);
    declareWar(dependencies, held, second);

    expect(atPeaceWith(game, one, held)).to.be.true;
    expect(atPeace(dependencies, held, second)).to.be.true;
    expect(standingWith(game, one, held)).to.equal('friend');
  });

  it('should hold no talks it opens, nor any at war', (): void => {
    const { game, held, meet, one, other } = start(),
      answers = (RuleType: any, ...players: Player[]): boolean[] =>
        game.rules.process(RuleType, ...players) as boolean[];

    meet(one, held);

    expect(answers(MayNegotiate, one, held)).to.include(false);
    expect(answers(MayNegotiate, held, one)).to.include(false);
    expect(answers(MayNegotiate, one, other)).not.to.include(false);
    expect(answers(MayOpenTalks, one, held)).to.eql([]);
    declareWar(dependenciesOf(game), one, held);
    expect(answers(MayOpenTalks, one, held)).to.eql([false]);
  });
});

describe('Talks with a city state', (): void => {
  it('should end as they begin, a Diplomat’s audience included', (): void => {
    const { game, held, meet, one, other } = start(),
      told: Player[][] = [],
      begin = (NegotiationType: typeof Negotiation, ...players: Player[]) => {
        const negotiation = new NegotiationType(...players, game.rules);

        negotiation.proceed(new Initiate(players[0], negotiation, game.rules));

        return negotiation.terminated();
      };

    game.engine.on('city-state:no-talks', (...players: Player[]) =>
      told.push(players)
    );
    [held, other].forEach((met) => meet(one, met));

    expect(begin(Negotiation, held, one)).to.be.true;
    expect(told).to.eql([[one, held]]);
    // Those they open themselves, for Deals, and any other's.
    expect(begin(OpenedTalks, one, held)).to.be.false;
    expect(begin(Negotiation, other, one)).to.be.false;
    expect(told).to.have.lengthOf(1);

    // Nor its own call to join its war, which the player never asked for.
    game.interactions.register(
      new WarCall(held, one, other, 0, null, game.rules, game.turn)
    );
    expect(begin(Negotiation, held, one)).to.be.true;
    expect(told).to.have.lengthOf(1);
  });

  it('should leave no war behind a peace, however it’s made', (): void => {
    const { game, held, meet, one, second } = start(),
      dependencies = dependenciesOf(game);

    [held, second].forEach((cityState) => meet(one, cityState));
    declareWar(dependencies, one, held);
    signPeace(dependencies, held, one);

    expect(atWarWith(game, one, held)).to.be.false;
    expect(atPeaceWith(game, one, held)).to.be.true;

    // So breaking it is another wrong.
    declareWar(dependencies, one, held);
    expect(influenceOf(game, one, second)).to.equal(-20);
  });
});

describe('A battle in a war with a city state', (): void => {
  it('should put off its peace when they attack, and not when it does', (): void => {
    const { game, held, meet, one } = start(),
      unit = (player: Player): Unit =>
        Object.assign(Object.create(Unit.prototype), {
          player: () => player,
        }),
      [mine, theirs] = [unit(one), unit(held)],
      battle = (loser: Unit, winner: Unit, attacker: Unit): void => {
        warGoesOn.process(loser, winner, { unit: () => attacker } as any);
      },
      warGoesOn = game.rules
        .get(Defeated)
        .find((rule: Defeated) => rule.id() === WAR_GOES_ON)!;

    meet(one, held);
    declareWar(dependenciesOf(game), one, held);

    for (let turn = 0; turn < 6; turn++) {
      game.turn.increment();
    }

    battle(mine, theirs, theirs);
    expect(turnsToPeace(game, one, held)).to.equal(4);
    battle(mine, theirs, mine);
    expect(turnsToPeace(game, one, held)).to.equal(10);
  });
});

describe('Talks about a city state', (): void => {
  it('should not end a computer player’s peace with one it’s a friend of', (): void => {
    const { game, held, meet, one, other } = start(),
      ending = (): boolean[] =>
        game.rules.process(
          TermValid,
          new EndTreatyTerm(one, other, held, Peace)
        ) as boolean[];

    meet(one, held);
    meet(one, other);

    expect(ending()).not.to.include(false);
    addInfluence(game, one, held, 40);
    expect(ending()).to.include(false);

    // A person's peace is theirs to end.
    game.clients.register(new Client(one));
    expect(ending()).not.to.include(false);
  });
});

describe('City states’ types', (): void => {
  it('should be the four, dealt evenly', (): void => {
    const { game, held, second } = start();

    dealTypes(game);
    expect(ownTypes).to.include(typeOf(game, held));
    expect(typeOf(game, held)).not.to.equal(typeOf(game, second));
  });
});

describe('Computer players', (): void => {
  const withLuck = (game: Game, luck: number): { drawn: number } => {
      const draws = { drawn: 0 };

      (game as unknown as { rng: () => number }).rng = () => {
        draws.drawn++;

        return luck;
      };

      return draws;
    },
    send = (game: Game, player: Player): boolean =>
      new SendGifts(game).attempt(new BeforeTurn(player, player));

  it('should send the smallest gift that makes them a friend, then none for a while', (): void => {
    const { game, held, meet, one } = start(),
      draws = withLuck(game, 0),
      treasury = goldTreasury(game, one)!;

    chooseType(game, held, ScienceCityState);
    meet(one, held);

    treasury.set(99);
    expect(send(game, one)).to.be.false;
    expect(draws.drawn).to.equal(0);

    // 60 is within two of the largest gifts, so it means to be the ally.
    treasury.set(360);
    expect(send(game, one)).to.be.true;
    expect(influenceOf(game, one, held)).to.equal(48);
    treasury.set(360);
    expect(send(game, one)).to.be.false;

    for (let turn = 0; turn < 10; turn++) {
      game.turn.increment();
    }

    // The smallest that will do.
    expect(send(game, one)).to.be.true;
    expect(treasury.value()).to.equal(210);
    expect(standingWith(game, one, held)).to.equal('ally');
  });

  it('should pay for a gift by the difficulty, sending one they can afford', (): void => {
    const { game, held, meet, one } = start(),
      treasury = goldTreasury(game, one)!;

    registerGiftPrice(game);
    game.difficulty.set(Chieftain);
    withLuck(game, 0);
    chooseType(game, held, ScienceCityState);
    meet(one, held);

    expect(giftsFor(game, one, held)).to.eql([
      { gold: 120, worth: 10 },
      { gold: 240, worth: 22 },
      { gold: 480, worth: 48 },
    ]);

    // Enough for the largest as it's listed, though not at their price.
    treasury.set(360);
    expect(send(game, one)).to.be.true;
    expect(treasury.value()).to.equal(120);
    expect(influenceOf(game, one, held)).to.equal(22);
  });

  it('should settle for being a friend where the ally is out of reach', (): void => {
    const { game, held, meet, one, other } = start();

    withLuck(game, 0);
    chooseType(game, held, ScienceCityState);
    meet(one, held);
    addInfluence(game, other, held, 100);
    goldTreasury(game, one)!.set(1000);

    expect(send(game, one)).to.be.true;
    expect(influenceOf(game, one, held)).to.equal(48);
    expect(goldTreasury(game, one)!.value()).to.equal(700);

    for (let turn = 0; turn < 10; turn++) {
      game.turn.increment();
    }

    expect(send(game, one)).to.be.false;
  });

  it('should send none to a city state they’re at war with', (): void => {
    const { game, held, meet, one } = start();

    withLuck(game, 0);
    chooseType(game, held, ScienceCityState);
    meet(one, held);
    declareWar(dependenciesOf(game), one, held);
    goldTreasury(game, one)!.set(1000);

    expect(send(game, one)).to.be.false;
    expect(giveGift(game, one, held, 75)).to.be.false;
  });
});
