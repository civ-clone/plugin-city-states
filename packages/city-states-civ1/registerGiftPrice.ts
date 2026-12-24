import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import GiftPrice from '@civ-clone/base-city-state-influence/Rules/GiftPrice';
import Player from '@civ-clone/core-player/Player';
import computerRatio from '@civ-clone/civ1-difficulty/lib/computerRatio';

/**
 * Computer players pay for gifts in `game` as they do for what their cities build: 160% on Chieftain down to 80% on
 *  Emperor, and less on Prince and above from AD while a human leads. A human pays what's listed at every level.
 */
export const registerGiftPrice = (game: Game): void => {
  const { ratio } = computerRatio({
    clientRegistry: game.clients,
    gameDifficultyRegistry: game.difficulty,
    playerRegistry: game.players,
    ruleRegistry: game.rules,
    turn: game.turn,
    year: game.year,
  });

  game.rules.register(
    new GiftPrice(
      'city-states-civ1:gift-price/difficulty',
      new Effect((_: number, player: Player): number => ratio(player) / 10)
    )
  );
};

export default registerGiftPrice;
