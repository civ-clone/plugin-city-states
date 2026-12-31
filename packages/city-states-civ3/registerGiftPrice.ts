import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import GiftPrice from '@civ-clone/base-city-state-influence/Rules/GiftPrice';
import Player from '@civ-clone/core-player/Player';
import { costFactor } from '@civ-clone/civ3/difficulty/level';
import isHuman from '@civ-clone/civ3/difficulty/isHuman';

/**
 * Computer players pay for gifts in `game` as they do for what their cities build (Civilization III's cost factor, of a
 *  person's 10): twice what's listed on Chieftain, what's listed on Regent, and less at each level above it. A person pays
 *  what's listed at every level.
 */
export const registerGiftPrice = (game: Game): void => {
  game.rules.register(
    new GiftPrice(
      'city-states-civ3:gift-price/difficulty',
      new Effect(
        (_: number, player: Player): number =>
          costFactor(game.difficulty, isHuman(player, game.clients)) / 10
      )
    )
  );
};

export default registerGiftPrice;
