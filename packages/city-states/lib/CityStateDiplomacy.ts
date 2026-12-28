import Negotiation from '@civ-clone/core-diplomacy/Negotiation';
import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';

/**
 * What a rule set's diplomacy answers for relations with a city state (`registerRelations`) and for its computer players'
 *  wars on one (`TakeCityState`). The glue package for each rule set has its own.
 */
export interface CityStateDiplomacy {
  /** Whether the two have a peace in force. */
  atPeace(player: Player, other: Player): boolean;
  /** They are at peace from now on, and any war between them is over. Changes nothing where that is so already. */
  makePeace(player: Player, other: Player): void;
  /** `player`, a computer player, goes to war with `cityState`, as the rule set has its computer players do. */
  goToWar(player: Player, cityState: Player): void;
  /** Whether `player`'s leader is an aggressive one. */
  isAggressive(player: Player): boolean;
  /** Whether `player`'s government keeps a computer player from starting a war. */
  isRestrained(player: Player): boolean;
  /** `player`'s military strength. */
  strength(player: Player): number;
  /** Whether the rule set's computer players would think a war on `cityState` worth starting. */
  wouldWin(player: Player, cityState: Player): boolean;
  /** Whom `term` would have the player it's from break the peace with, or `null` for a term that breaks none. */
  brokenBy(term: Term): Player | null;
  /** Whether `negotiation` was opened by `cityState` for a reason of its own, so that `player` needn't be told it holds none. */
  isUnasked(
    negotiation: Negotiation,
    player: Player,
    cityState: Player
  ): boolean;
}

export default CityStateDiplomacy;
