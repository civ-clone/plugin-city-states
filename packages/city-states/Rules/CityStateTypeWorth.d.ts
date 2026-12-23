import { CityStateTypeClass } from '@civ-clone/base-city-state-influence/CityStateType';
import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
/**
 * How much computer player `player` wants the friendship of a city state of `Type`: 1 for one it wants as much as most.
 *  The answers are added up, and one it wants 0 or less of gets no gift. A package that adds a type says what it's worth.
 */
export declare class CityStateTypeWorth extends Rule<
  [Type: CityStateTypeClass, player: Player],
  number
> {}
export default CityStateTypeWorth;
