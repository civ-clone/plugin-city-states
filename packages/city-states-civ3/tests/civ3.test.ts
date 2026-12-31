import {
  Chieftain,
  Regent,
  Sid,
} from '@civ-clone/civ3/difficulty/Difficulties';
import {
  addInfluence,
  atWarWith,
  giftsFor,
  influenceOf,
  makePeace as askForPeace,
  turnsToPeace,
} from '@civ-clone/base-city-state-influence/standing';
import { declareWar } from '@civ-clone/civ3/diplomacy/lib/declareWar';
import {
  dependenciesOf,
  register as registerDiplomacy,
} from '@civ-clone/civ3/diplomacy/registerRules';
import { Agreement, agreements } from '@civ-clone/core-agreement/Agreement';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import AllianceAgainstTerm from '@civ-clone/base-deal-term-alliance-against/AllianceAgainstTerm';
import Bombardment from '@civ-clone/civ3/computer-player/Strategies/Bombardment';
import Build from '@civ-clone/core-city-build/Rules/Build';
import City from '@civ-clone/core-city/City';
import Client from '@civ-clone/core-client/Client';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import Deal from '@civ-clone/core-deal/Deal';
import EmbargoTerm from '@civ-clone/base-deal-term-embargo/EmbargoTerm';
import EndTreatyTerm from '@civ-clone/base-deal-term-end-treaty/EndTreatyTerm';
import Game from '@civ-clone/core-game/Game';
import Errands from '@civ-clone/civ3/computer-player/lib/Errands';
import GiftPrice from '@civ-clone/base-city-state-influence/Rules/GiftPrice';
import Gold from '@civ-clone/base-city-yield-gold/Gold';
import Leaders from '@civ-clone/civ3/computer-player/Strategies/Leaders';
import MayNegotiate from '@civ-clone/library-diplomacy/Rules/Player/MayNegotiate';
import MutualProtectionTerm from '@civ-clone/base-deal-term-mutual-protection/MutualProtectionTerm';
import Peace from '@civ-clone/base-diplomacy-declaration-peace/Peace';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import PlayerTreasury from '@civ-clone/core-treasury/PlayerTreasury';
import PriorityRule from '@civ-clone/core-strategy/Rules/Priority';
import StayHome from '@civ-clone/city-states/Strategies/StayHome';
import Term from '@civ-clone/core-deal/Term';
import TermAvailable from '@civ-clone/core-deal/Rules/TermAvailable';
import TermValid from '@civ-clone/core-deal/Rules/TermValid';
import Tile from '@civ-clone/core-world/Tile';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { UnitedNations } from '@civ-clone/civ3/wonder/Wonders';
import Unit from '@civ-clone/core-unit/Unit';
import { atPeace } from '@civ-clone/civ3/diplomacy/lib/standing';
import { comeToAid } from '@civ-clone/civ3/diplomacy/lib/protection';
import { cityStates } from '@civ-clone/base-civilizations/roster';
import { expect } from 'chai';
import { makeCityState } from '@civ-clone/base-city-state/cityStateOf';
import registerCityStates from '@civ-clone/city-states/registerCityStates';
import { KEEPS_HOME_PRIORITY } from '../index';
import registerBuilds from '../registerBuilds';
import registerFromHome from '../registerFromHome';
import { registerStayHome } from '@civ-clone/city-states/registerStayHome';
import { register as registerComputerPlayer } from '@civ-clone/civ3/computer-player/registerRules';
import registerGiftPrice from '../registerGiftPrice';
import registerInfluence from '@civ-clone/city-states/registerInfluence';
import registerRelations from '../registerRelations';

// Two players and two city states, by Civilization III's diplomacy, each with a city.
const start = () => {
  const game = new Game(),
    player = (): Player => {
      const one = new Player(game.rules),
        [CivilizationType] = cityStates[game.players.length],
        tile = {} as Tile;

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

  const [one, other, held, second] = [player(), player(), player(), player()],
    dependencies = dependenciesOf(game),
    isAtPeace = (a: Player, b: Player): boolean => atPeace(dependencies, a, b);

  [held, second].forEach((cityState) => makeCityState(game, cityState));

  return { dependencies, game, held, isAtPeace, meet, one, other, second };
};

describe('City states in Civilization III', function (): void {
  this.timeout(20000);

  it('should be at peace with all they meet, other city states included', (): void => {
    const { game, held, isAtPeace, meet, one, second } = start();

    meet(one, held);
    meet(held, second);

    expect(isAtPeace(one, held)).to.equal(true);
    expect(isAtPeace(held, second)).to.equal(true);
    expect(giftsFor(game, one, held)).to.have.lengthOf(3);
  });

  it('should be at war with whoever breaks the peace, until they ask for it back', (): void => {
    const { dependencies, game, held, isAtPeace, meet, one, second } = start();

    meet(one, held);
    meet(one, second);
    declareWar(dependencies, one, held);

    expect(isAtPeace(one, held)).to.equal(false);
    expect(atWarWith(game, one, held)).to.equal(true);
    expect(influenceOf(game, one, held)).to.equal(-60);
    expect(influenceOf(game, one, second)).to.equal(-10);

    // Its turns don't mend it, nor does it before the wait is over.
    game.rules.process(TurnStart, one);
    expect(isAtPeace(one, held)).to.equal(false);

    while (turnsToPeace(game, one, held) !== 0) {
      game.turn.increment();
    }

    askForPeace(game, one, held);
    expect(isAtPeace(one, held)).to.equal(true);
    expect(atWarWith(game, one, held)).to.equal(false);
  });

  it('should make peace again at once when they end it themselves', (): void => {
    const { dependencies, held, isAtPeace, meet, one } = start();

    meet(one, held);
    declareWar(dependencies, held, one);

    expect(isAtPeace(one, held)).to.equal(true);
  });

  it('should hold no talks', (): void => {
    const { game, held, meet, one, other } = start(),
      may = (a: Player, b: Player): boolean =>
        game.rules.process(MayNegotiate, a, b).every((answer) => answer);

    meet(one, held);
    meet(one, other);

    expect(may(one, other)).to.equal(true);
    expect(may(one, held)).to.equal(false);
    expect(may(held, one)).to.equal(false);
  });

  it('should take no side: no pact, alliance or embargo with one or against one', (): void => {
    const { game, held, one, other } = start(),
      available = (term: Term): boolean =>
        game.rules
          .process(
            TermAvailable,
            term,
            new Deal(term.from(), term.to(), term),
            null
          )
          .every((answer) => answer);

    expect(available(new MutualProtectionTerm(one, held))).to.equal(false);
    expect(available(new MutualProtectionTerm(held, one))).to.equal(false);
    [AllianceAgainstTerm, EmbargoTerm].forEach((Sided) => {
      expect(available(new Sided(one, held, other)), Sided.name).to.equal(
        false
      );
      expect(available(new Sided(one, other, held)), Sided.name).to.equal(
        false
      );
    });

    // Two players may still sign them, against another.
    expect(
      game.rules
        .get(TermAvailable)
        .filter(
          (rule) =>
            rule.id() ===
            'city-states-civ3:term/available/city-states-take-no-side'
        )
        .some((rule) =>
          rule.validate(
            new MutualProtectionTerm(one, other),
            new Deal(one, other),
            null
          )
        )
    ).to.equal(false);
  });

  it('should not lose a friend who is a computer player to somebody’s talk', (): void => {
    const { game, held, meet, one, other } = start(),
      valid = (): boolean => {
        const term = new EndTreatyTerm(one, other, held, Peace);

        return game.rules
          .process(TermValid, term, new Deal(one, other, term), null)
          .every((answer) => answer);
      };

    game.clients.register(new AIClient(one));
    meet(one, held);
    meet(one, other);
    expect(valid()).to.equal(true);
    addInfluence(game, one, held, 40);
    expect(valid()).to.equal(false);
  });

  it('should cost computer players by the level for gifts, and people what’s listed', (): void => {
    const price = (Level: typeof Regent, human = false): number => {
      const game = new Game(),
        person = new Player(game.rules),
        computer = new Player(game.rules);

      game.players.register(computer, person);
      game.clients.register(new Client(person), new AIClient(computer));
      game.difficulty.set(Level);
      registerGiftPrice(game);

      return game.rules
        .process(GiftPrice, 100, human ? person : computer, computer)
        .reduce((total: number, value: number) => total * value, 100);
    };

    expect([Chieftain, Regent, Sid].map((Level) => price(Level))).to.eql([
      200, 100, 40,
    ]);
    expect(price(Sid, true)).to.equal(100);
  });

  it('should put its leaders to work and fire its guns, then keep home before any errand', async (): Promise<void> => {
    const unit = Object.create(Unit.prototype) as Unit,
      { game, held, one } = start(),
      asked = (player: Player): string[] => {
        const action = {
          player: () => player,
          value: () => unit,
        } as unknown as PlayerAction;

        // In the order they're tried, whatever each would handle.
        return [Errands, StayHome, Leaders, Bombardment]
          .map((Type): [string, number] => [
            Type.name,
            Math.min(
              ...game.rules
                .process(
                  PriorityRule,
                  action,
                  game.strategies
                    .entries()
                    .find((strategy) => strategy instanceof Type)!
                )
                .map((priority) => priority.value())
            ),
          ])
          .sort(([, a], [, b]) => a - b)
          .map(([name]) => name);
      };

    registerComputerPlayer(game);
    registerStayHome(game, 'test', KEEPS_HOME_PRIORITY);
    registerFromHome(game);
    expect(asked(held).slice(0, 2)).to.have.members(['Leaders', 'Bombardment']);
    expect(asked(held)[2]).to.equal('StayHome');
    // Another player's are in Civilization III's own order: `StayHome` isn't asked about theirs.
    expect(asked(one).filter((name) => name !== 'StayHome')[0]).to.equal(
      'Errands'
    );
  });

  it('should not build the United Nations, and others may', (): void => {
    const { game, held, one } = start(),
      may = (player: Player): boolean =>
        game.rules
          .process(
            Build,
            game.cities.getByPlayer(player)[0],
            UnitedNations as any
          )
          .every((criterion) => criterion.validate());

    registerBuilds(game);
    expect(may(held)).to.equal(false);
    expect(may(one)).to.equal(true);
  });

  it('should bring nobody into a war by a pact, and keep it', (): void => {
    const { dependencies, game, held, isAtPeace, meet, one, other } = start(),
      pact = new Agreement(
        one,
        other,
        [
          new MutualProtectionTerm(one, other),
          new MutualProtectionTerm(other, one),
        ],
        20,
        1
      );

    meet(one, held);
    meet(one, other);
    meet(other, held);
    game.extension(agreements).register(pact);
    declareWar(dependencies, other, held);
    comeToAid(game, held, other);

    expect(isAtPeace(one, held)).to.equal(true);
    expect(game.extension(agreements).includes(pact)).to.equal(true);
    expect(influenceOf(game, one, held)).to.equal(0);
  });
});
