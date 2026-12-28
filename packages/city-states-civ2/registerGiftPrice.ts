import { levelOf, shieldRows } from '@civ-clone/civ2-difficulty/level';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import GiftPrice from '@civ-clone/base-city-state-influence/Rules/GiftPrice';
import Player from '@civ-clone/core-player/Player';
import isHuman from '@civ-clone/civ2-difficulty/isHuman';
import lateGame from '@civ-clone/civ2-difficulty/lib/lateGame';

/**
 * Computer players pay for gifts in `game` as they do for what their cities build (civ2-difficulty's `build-cost`): 150% on
 *  Chieftain down to 80% on Deity, and up to 20% less from turn 200 while a person leads. A person pays what's listed at
 *  every level.
 */
export const registerGiftPrice = (game: Game): void => {
  const late = lateGame({
    cityImprovementRegistry: game.cityImprovements,
    clientRegistry: game.clients,
    gameDifficultyRegistry: game.difficulty,
    playerRegistry: game.players,
    playerResearchRegistry: game.playerResearch,
    ruleRegistry: game.rules,
    turn: game.turn,
    wonderRegistry: game.wonders,
  });

  game.rules.register(
    new GiftPrice(
      'city-states-civ2:gift-price/difficulty',
      new Effect((_: number, player: Player): number =>
        isHuman(player, game.clients)
          ? 1
          : shieldRows(levelOf(game.difficulty), false, late()) / 10
      )
    )
  );
};

export default registerGiftPrice;
