import {
  atPeace,
  mood,
  power,
  republican,
} from '@civ-clone/civ1-diplomacy/lib/standing';
import {
  declareWar,
  makePeace,
} from '@civ-clone/civ1-diplomacy/lib/declareWar';
import { pendingCalls, warCallIn } from '@civ-clone/civ1-diplomacy/lib/warCall';
import { CityStateDiplomacy } from '@civ-clone/city-states/lib/CityStateDiplomacy';
import EndTreatyTerm from '@civ-clone/base-deal-term-end-treaty/EndTreatyTerm';
import Game from '@civ-clone/core-game/Game';
import Negotiation from '@civ-clone/core-diplomacy/Negotiation';
import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';
import { dependenciesOf } from '@civ-clone/civ1-diplomacy/registerRules';
import { wouldGoToWar } from '@civ-clone/civ1-diplomacy/lib/wouldGoToWar';

/** Civilization's diplomacy, as relations with a city state and its computer players' wars on one ask it. */
export const diplomacy = (game: Game): CityStateDiplomacy => {
  const dependencies = dependenciesOf(game);

  return {
    atPeace: (player: Player, other: Player): boolean =>
      atPeace(dependencies, player, other),
    makePeace: (player: Player, other: Player): void =>
      makePeace(dependencies, player, other),
    goToWar: (player: Player, cityState: Player): void =>
      declareWar(dependencies, player, cityState),
    isAggressive: (player: Player): boolean => mood(dependencies, player) > 0,
    isRestrained: (player: Player): boolean => republican(dependencies, player),
    strength: (player: Player): number => power(dependencies, player),
    wouldWin: (player: Player, cityState: Player): boolean =>
      wouldGoToWar(dependencies, player, cityState),
    brokenBy: (term: Term): Player | null =>
      term instanceof EndTreatyTerm ? term.with() : null,
    // A city state's own call to join its war (`callToWar`), which no one asked for.
    isUnasked: (
      negotiation: Negotiation,
      player: Player,
      cityState: Player
    ): boolean =>
      pendingCalls(dependencies, cityState, player).length > 0 ||
      warCallIn(dependencies, negotiation) !== null,
  };
};

export default diplomacy;
