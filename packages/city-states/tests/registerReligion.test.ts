import FoundsReligions from '@civ-clone/core-religion/Rules/FoundsReligions';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import { expect } from 'chai';
import { makeCityState } from '@civ-clone/base-city-state/cityStateOf';
import registerReligion from '../registerReligion';

describe('registerReligion', (): void => {
  it('should say a city state founds no religion, and nothing of any other player', (): void => {
    const game = new Game(),
      cityState = new Player(game.rules),
      civilization = new Player(game.rules);

    game.players.register(cityState, civilization);
    registerReligion(game);
    makeCityState(game, cityState);

    expect(game.rules.process(FoundsReligions, cityState)).to.eql([false]);
    expect(game.rules.process(FoundsReligions, civilization)).to.eql([]);
  });
});
