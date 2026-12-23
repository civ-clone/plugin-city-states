import BuildItem from '@civ-clone/core-city-build/BuildItem';
/** The fewest defenders a city state keeps in its city, and builds before anything else: it's all it has. */
export declare const DEFENDERS = 2;
/** How many it has in its city before the city builds something else rather than one more it doesn't need. */
export declare const GUARD = 4;
/** How many turns one of its units is stuck away from its city before it's disbanded. */
export declare const STRANDED_TURNS = 10;
/** How many times stronger than an enemy its unit is before it attacks it. */
export declare const SURE = 1.5;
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
/** The improvements among `available`, without Wonders and a Palace. */
export declare const improvementsIn: (available: BuildItem[]) => BuildItem[];
/** Whether `item` is a Wonder. */
export declare const isWonder: (item: object) => boolean;
/** Whether `item` is a part of a spaceship. */
export declare const isPart: (item: object) => boolean;
/**
 * What a city state's city builds in place of `chosen`, the rule set's choice, or `null` to build that: never a part of a
 *  spaceship, and no more units than its guard, nor one it couldn't support. It's the cheapest improvement it could have. With
 *  none left it's the city's Capitalization, or a Wonder to put its shields in until there's an improvement again: more
 *  units would only cost it shields.
 */
export declare const insteadOf: (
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
) => BuildItem | null;
