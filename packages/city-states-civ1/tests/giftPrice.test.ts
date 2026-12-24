import {
  Chieftain,
  Emperor,
  King,
  Prince,
} from '@civ-clone/civ1-difficulty/Difficulties';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import Client from '@civ-clone/core-client/Client';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import GiftPrice from '@civ-clone/base-city-state-influence/Rules/GiftPrice';
import Player from '@civ-clone/core-player/Player';
import Rank from '@civ-clone/core-power/Rules/Rank';
import YearRule from '@civ-clone/core-game-year/Rules/Year';
import { expect } from 'chai';
import { gifts } from '@civ-clone/city-states/numbers';
import registerGiftPrice from '../registerGiftPrice';

describe('What gifts cost by difficulty', (): void => {
  const prices = (
    Level: typeof King,
    { human = false, year = -4000, humanLeads = true } = {}
  ): number[] => {
    const game = new Game(),
      person = new Player(game.rules),
      computer = new Player(game.rules),
      held = new Player(game.rules);

    game.players.register(computer, person);
    game.clients.register(new Client(person), new AIClient(computer));
    game.difficulty.set(Level);
    game.rules.register(
      new YearRule(new Effect((): number => year)),
      new Rank(
        new Effect((player: Player): number =>
          (player === person) === humanLeads ? 2 : 1
        )
      )
    );
    registerGiftPrice(game);

    return gifts.map(([gold]) =>
      Math.round(
        game.rules
          .process(GiftPrice, gold, human ? person : computer, held)
          .reduce((total: number, value: number) => total * value, gold)
      )
    );
  };

  it('should be more for a computer player on the easier levels, and less on Emperor', (): void => {
    expect(prices(Chieftain)).to.eql([120, 240, 480]);
    expect(prices(Prince)).to.eql([90, 180, 360]);
    expect(prices(King)).to.eql([75, 150, 300]);
    expect(prices(Emperor)).to.eql([60, 120, 240]);
  });

  it('should be less from AD on Prince and above, while a human leads', (): void => {
    expect(prices(Chieftain, { year: 1 })).to.eql([120, 240, 480]);
    expect(prices(Prince, { year: 1 })).to.eql([75, 150, 300]);
    expect(prices(King, { year: 1 })).to.eql([60, 120, 240]);
    expect(prices(Emperor, { year: 1 })).to.eql([45, 90, 180]);
    expect(prices(King, { year: 1, humanLeads: false })).to.eql([75, 150, 300]);
  });

  it('should be what’s listed for a human at every level', (): void => {
    for (const Level of [Chieftain, Emperor]) {
      expect(prices(Level, { human: true, year: 1 })).to.eql([75, 150, 300]);
    }
  });
});
