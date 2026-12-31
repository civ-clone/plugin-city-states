import AllianceAgainstTerm from '@civ-clone/base-deal-term-alliance-against/AllianceAgainstTerm';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import EmbargoTerm from '@civ-clone/base-deal-term-embargo/EmbargoTerm';
import Game from '@civ-clone/core-game/Game';
import MutualProtectionTerm from '@civ-clone/base-deal-term-mutual-protection/MutualProtectionTerm';
import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';
import TermAvailable from '@civ-clone/core-deal/Rules/TermAvailable';
import diplomacy from './diplomacy';
import { isCityState } from '@civ-clone/base-city-state/cityStateOf';
import { registerRelations as registerSharedRelations } from '@civ-clone/city-states/registerRelations';

// Whom a term that takes sides is about: the two who sign it, and whoever it's against.
const sidesOf = (term: Term): Player[] | null =>
  term instanceof AllianceAgainstTerm || term instanceof EmbargoTerm
    ? [term.from(), term.to(), term.against()]
    : term instanceof MutualProtectionTerm
    ? [term.from(), term.to()]
    : null;

/**
 * War and peace with a city state in `game`, by Civilization III's rules (city-states' `registerRelations`). Those have
 *  pacts, alliances and embargoes besides, with the Deals add-on: a city state takes no side, so it signs none, and none
 *  is signed against one, as whoever joined a war on it would break a peace it makes again at once.
 */
export const registerRelations = (game: Game): void => {
  game.rules.register(
    new TermAvailable(
      'city-states-civ3:term/available/city-states-take-no-side',
      new Criterion(
        (term: Term): boolean =>
          sidesOf(term)?.some((player) => isCityState(game, player)) ?? false
      ),
      new Effect((): boolean => false)
    )
  );
  registerSharedRelations(game, 'city-states-civ3', diplomacy(game));
};

export default registerRelations;
