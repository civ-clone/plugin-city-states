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
  /** Whether the city has grown since it built a worker it couldn't support, if it has. */
  canFound: boolean;
  /** How many shields the city makes beyond what it spends on the units it supports. */
  shields: number;
  /** Whether the city is short of a unit to defend it. */
  undefended: boolean;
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

/** The improvements among `available`, without Wonders and a Palace. */
export const improvementsIn = (available: BuildItem[]): BuildItem[] =>
  available.filter(
    (buildItem) =>
      ![Unit, Wonder, Part, Palace].some(
        (Type) => buildItem.item() === Type || isA(Type, buildItem.item())
      ) && !isCapitalization(buildItem.item())
  );

/** Whether `item` is a Wonder. */
export const isWonder = (item: object): boolean => isA(Wonder, item);

/** Whether `item` is a part of a spaceship. */
export const isPart = (item: object): boolean => isA(Part, item);

/**
 * What a city state's city builds in place of `chosen`, the rule set's choice, or `null` to build that: never a part of a
 *  spaceship, and no more units than its guard, nor one it couldn't support. It's the cheapest improvement it could have. With
 *  none left it's the city's Capitalization, or a Wonder to put its shields in until there's an improvement again: more
 *  units would only cost it shields.
 */
export const insteadOf = (
  chosen: object,
  available: BuildItem[],
  {
    canFound,
    defenders,
    isDefender,
    isWorker,
    shields,
    short,
    undefended,
  }: CityNeeds
): BuildItem | null => {
  const isSpare =
    isA(Unit, chosen) &&
    !undefended &&
    (shields < 1 ||
      (isWorker(chosen) ? !canFound : !short && defenders >= GUARD));

  if (!isPart(chosen) && !isSpare) {
    return null;
  }

  const ofKind = (isKind: (item: object) => boolean): BuildItem | undefined =>
    cheapest(available.filter((buildItem) => isKind(buildItem.item())));

  return (
    cheapest(improvementsIn(available)) ??
    ofKind(isCapitalization) ??
    ofKind(isWonder) ??
    // Something, rather than the part, or a worker that would cost the city a citizen and be lost.
    (isPart(chosen) || isWorker(chosen) ? ofKind(isDefender) : undefined) ??
    null
  );
};
