import {
  AI_GIFT_CHANCE,
  AI_GIFT_MARGIN,
  AI_GIFT_MOST,
  AI_GIFT_RESERVE,
} from '../numbers';
import {
  Gift,
  allyOf,
  giftsFor,
  giftsLately,
  giveGift,
  goldTreasury,
  haveMet,
  influenceNumber,
  influenceOf,
  mostInfluence,
  seeksInfluence,
  standingCityStates,
} from '@civ-clone/base-city-state-influence/standing';
import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import CityStateTypeWorth from '../Rules/CityStateTypeWorth';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
import { cityStates } from '@civ-clone/base-city-state/CityState';
import { typeOf } from '@civ-clone/base-city-state-influence/types';

type Wanted = { cityState: Player; gift: Gift; worth: number };

/**
 * A computer player with gold to spare sends a gift now and then, before its turn: to the city state it wants most
 *  (`CityStateTypeWorth`), of those a gift can make its ally or its friend, or keep so. It sends the smallest that does,
 *  or else the largest it can where one more like it would, and saves up where neither does. It doesn't send one soon after
 *  another, which would be worth less, nor try for an ally's place that's out of reach. The game's random numbers are
 *  drawn only when there's a gift to send.
 */
export class SendGifts extends Strategy {
  private _game: Game;

  constructor(game: Game) {
    super(game.rules);

    this._game = game;
  }

  handles(action: PlayerAction): boolean {
    return (
      action instanceof BeforeTurn &&
      this._game.extension(cityStates).length > 0 &&
      seeksInfluence(this._game, action.player())
    );
  }

  attempt(action: PlayerAction): boolean {
    const game = this._game,
      player = action.player(),
      gold = goldTreasury(game, player)?.value() ?? 0,
      [best] = standingCityStates(game)
        .map((cityState) => this.wanted(player, cityState, gold))
        .filter((wanted): wanted is Wanted => wanted !== null)
        .sort((a, b) => b.worth - a.worth);

    return (
      best !== undefined &&
      game.rng() < AI_GIFT_CHANCE &&
      giveGift(game, player, best.cityState, best.gift.gold)
    );
  }

  private wanted(
    player: Player,
    cityState: Player,
    gold: number
  ): Wanted | null {
    const game = this._game,
      Type = typeOf(game, cityState);

    if (Type === null || !haveMet(game, player, cityState)) {
      return null;
    }

    const worth = game.rules
        .process(CityStateTypeWorth, Type, player)
        .reduce((total: number, value: number) => total + value, 0),
      gifts = giftsFor(game, player, cityState),
      affordable = gifts.filter((gift) => gift.gold + AI_GIFT_RESERVE <= gold),
      most = affordable[affordable.length - 1];

    if (
      worth <= 0 ||
      most === undefined ||
      giftsLately(game, player, cityState) > 0
    ) {
      return null;
    }

    const influence = influenceOf(game, player, cityState),
      friendAt = influenceNumber(game, 'friend', player, cityState),
      allyAt = influenceNumber(game, 'ally', player, cityState),
      ally = allyOf(game, cityState),
      limit = Math.min(AI_GIFT_MOST, mostInfluence(game, player, cityState)),
      // To be its ally, they need more than the one it has.
      needed =
        ally === null || ally === player
          ? allyAt
          : Math.max(allyAt, influenceOf(game, ally, cityState) + 1),
      // The best standing it could have first, each until it's safely above what that needs.
      targets = [
        ...(needed <= limit ? [needed] : []),
        ...(ally === player ? [] : [friendAt]),
      ]
        .map((target) => ({
          target,
          safe: Math.min(target + AI_GIFT_MARGIN, limit),
        }))
        .filter(({ safe }) => influence < safe),
      // What's left of a gift by the time another is worth as much.
      faded =
        influenceNumber(game, 'drift', player, cityState) *
        influenceNumber(game, 'gift-window', player, cityState),
      [gift] = targets.flatMap(
        ({ target, safe }) =>
          affordable.find(({ worth }) => influence + worth >= safe) ??
          (influence + most.worth * 2 - faded >= target ? most : [])
      );

    return gift === undefined ? null : { cityState, gift, worth };
  }
}

export default SendGifts;
