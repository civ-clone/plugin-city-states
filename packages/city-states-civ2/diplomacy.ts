import {
  atPeace,
  attack,
  strength,
} from '@civ-clone/civ2-diplomacy/lib/standing';
import {
  declareWarQuietly,
  makeTreatyPeace,
} from '@civ-clone/civ2-diplomacy/lib/effects';
import { CityStateDiplomacy } from '@civ-clone/city-states/lib/CityStateDiplomacy';
import EndTreatyTerm from '@civ-clone/base-deal-term-end-treaty/EndTreatyTerm';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';
import War from '@civ-clone/base-diplomacy-declaration-war/War';
import WarTerm from '@civ-clone/base-deal-term-war/WarTerm';
import { activeDeclarations } from '@civ-clone/base-diplomacy/lib/declareWar';
import dependenciesOf from '@civ-clone/civ2-diplomacy/lib/dependenciesOf';
import { feelsSecure } from '@civ-clone/civ2-diplomacy/lib/rules/turnStart';
import readers from '@civ-clone/civ2-diplomacy/lib/readers';
import { senateGovernment } from '@civ-clone/civ2-diplomacy/lib/senate';

/** Civilization II's diplomacy, as relations with a city state and its computer players' wars on one ask it. */
export const diplomacy = (game: Game): CityStateDiplomacy => {
  const dependencies = dependenciesOf(game),
    { nuclear } = readers(dependencies);

  return {
    // A peace, or the alliance that stands on one: a ceasefire isn't one.
    atPeace: (player: Player, other: Player): boolean =>
      atPeace(dependencies, player, other),
    // As two computer players make it, which ends any war too. A city state's own attack ends the peace, which is made again
    //  at once, and then puts a war in force behind it (`forceWar`), so that is ended as the next turn starts
    //  (`registerRelations`' `keep-peace`): it would be there still if that peace ended.
    makePeace: (player: Player, other: Player): void => {
      if (
        !atPeace(dependencies, player, other) ||
        activeDeclarations(dependencies, War, player, other).length > 0
      ) {
        makeTreatyPeace(dependencies, player, other);
      }
    },
    // As when their units meet (`civsMeet`): with no declaration, so at no cost to its reputation.
    goToWar: (player: Player, cityState: Player): void => {
      declareWarQuietly(dependencies, player, cityState);
      game.engine.emit(
        'civ2-diplomacy:computers-went-to-war',
        player,
        cityState
      );
    },
    isAggressive: (player: Player): boolean => attack(dependencies, player) > 0,
    isRestrained: (player: Player): boolean =>
      senateGovernment(dependencies, player) !== 'none',
    strength: (player: Player): number => strength(dependencies, player),
    wouldWin: (player: Player, cityState: Player): boolean =>
      feelsSecure(dependencies, player, cityState, nuclear),
    brokenBy: (term: Term): Player | null =>
      term instanceof EndTreatyTerm
        ? term.with()
        : term instanceof WarTerm
        ? term.against()
        : null,
    // Its computer players ask for an audience of their own only with those they deal with (`ConductsDiplomacy`).
    isUnasked: (): boolean => false,
  };
};

export default diplomacy;
