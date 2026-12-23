import BuildItem from '@civ-clone/core-city-build/BuildItem';
import Palace from '@civ-clone/base-city-improvement-palace/Palace';
import Part from '@civ-clone/core-spaceship/Part';
import Unit from '@civ-clone/core-unit/Unit';
import Wonder from '@civ-clone/core-wonder/Wonder';
import { isCapitalization } from '@civ-clone/base-city-improvement-capitalization/lib/capitalizationRules';

/** The fewest defenders a city state keeps in its city, and builds before anything else: it's all it has. */
export const DEFENDERS = 2;

/** How many it has in its city before the city builds something else rather than one more it doesn't need. */
export const GUARD = 4;

/** How many turns one of its units is stuck away from its city before it's disbanded. */
export const STRANDED_TURNS = 10;

/** How many times stronger than an enemy its unit is before it attacks it. */
export const SURE = 1.5;

const isA = (Type: Function, item: object): boolean =>
  Object.prototype.isPrototypeOf.call(Type, item);

export interface CityNeeds {
  /** How many units that could defend it are in the city. */
  defenders: number;
  /** Whether a kind of unit could defend a city. */
  isDefender(item: object): boolean;
  /** Whether a kind of unit works the land. */
  isWorker(item: object): boolean;
  /** Whether the city is short of a unit, to defend it or to keep order. */
  short: boolean;
}

const cheapest = (items: BuildItem[]): BuildItem | undefined =>
  [...items].sort((a, b) => a.cost().value() - b.cost().value())[0];

/**
 * What a city state's city builds in place of `chosen`, the rule set's choice, or `null` to build that: never a part of a
 *  spaceship, and no more units than its guard while there's an improvement it could have. Not a Wonder, which the rule
 *  set chooses when the city could use one and finish it.
 */
export const insteadOf = (
  chosen: object,
  available: BuildItem[],
  { defenders, isDefender, isWorker, short }: CityNeeds
): BuildItem | null => {
  const isPart = isA(Part, chosen),
    isSpare =
      isA(Unit, chosen) && !isWorker(chosen) && !short && defenders >= GUARD;

  if (!isPart && !isSpare) {
    return null;
  }

  const buildings = available.filter(
    (buildItem) =>
      ![Unit, Wonder, Part, Palace].some(
        (Type) => buildItem.item() === Type || isA(Type, buildItem.item())
      )
  );

  return (
    cheapest(
      buildings.filter((buildItem) => !isCapitalization(buildItem.item()))
    ) ??
    cheapest(buildings) ??
    // Something, rather than the part.
    (isPart
      ? cheapest(available.filter((buildItem) => isDefender(buildItem.item())))
      : undefined) ??
    null
  );
};
