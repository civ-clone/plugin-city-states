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
  /** How many units that could defend it are in the city. */
  defenders: number;
  /** Whether a kind of unit could defend a city. */
  isDefender(item: object): boolean;
  /** Whether a kind of unit works the land. */
  isWorker(item: object): boolean;
  /** Whether the city is short of a unit, to defend it or to keep order. */
  short: boolean;
}
/**
 * What a city state's city builds in place of `chosen`, the rule set's choice, or `null` to build that: never a part of a
 *  spaceship, and no more units than its guard while there's an improvement it could have. Not a Wonder, which the rule
 *  set chooses when the city could use one and finish it.
 */
export declare const insteadOf: (
  chosen: object,
  available: BuildItem[],
  { defenders, isDefender, isWorker, short }: CityNeeds
) => BuildItem | null;
