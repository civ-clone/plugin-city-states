import {
  Chieftain,
  Deity,
  Emperor,
  King,
  Prince,
  Warlord,
} from '@civ-clone/civ2-difficulty/Difficulties';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import Client from '@civ-clone/core-client/Client';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import GiftPrice from '@civ-clone/base-city-state-influence/Rules/GiftPrice';
import Player from '@civ-clone/core-player/Player';
import Rank from '@civ-clone/core-power/Rules/Rank';
import { expect } from 'chai';
import { gifts } from '@civ-clone/city-states/numbers';
import registerGiftPrice from '../registerGiftPrice';

describe('What gifts cost by difficulty, in Civilization II', (): void => {
  const prices = (
    Level: typeof King,
    { human = false, turn = 1, humanLeads = true } = {}
  ): number[] => {
    const game = new Game(),
      person = new Player(game.rules),
      computer = new Player(game.rules),
      held = new Player(game.rules);

    game.players.register(computer, person);
    game.clients.register(new Client(person), new AIClient(computer));
    game.difficulty.set(Level);
    game.rules.register(
      new Rank(
        new Effect((player: Player): number =>
          (player === person) === humanLeads ? 2 : 1
        )
      )
    );

    while (game.turn.value() < turn) {
      game.turn.increment();
    }

    registerGiftPrice(game);

    return gifts.map(([gold]) =>
      Math.round(
        game.rules
          .process(GiftPrice, gold, human ? person : computer, held)
          .reduce((total: number, value: number) => total * value, gold)
      )
    );
  };

  it('should be what a computer player’s cities pay for what they build, at each level', (): void =>
    expect(
      [Chieftain, Warlord, Prince, King, Emperor, Deity].map(
        (Level) => prices(Level)[1]
      )
    ).to.eql([225, 195, 180, 150, 135, 120]));

  it('should be less from turn 200 above Warlord, while a human leads', (): void => {
    expect(prices(King, { turn: 199 })).to.eql([75, 150, 300]);
    expect(prices(King, { turn: 200 })).to.eql([60, 120, 240]);
    expect(prices(Warlord, { turn: 200 })[1]).to.equal(195);
    expect(prices(King, { turn: 200, humanLeads: false })[1]).to.equal(150);
  });

  it('should be what’s listed for a human at every level', (): void =>
    [Chieftain, Deity].forEach((Level) =>
      expect(prices(Level, { human: true, turn: 200 })).to.eql([75, 150, 300])
    ));
});
