import Aggressive from '@civ-clone/base-leader-trait-aggression/Aggression/Aggressive';
import Civilized from '@civ-clone/base-leader-trait-militarism/Militarism/Civilized';
import Expansionist from '@civ-clone/base-leader-trait-development/Development/Expansionist';
import Friendly from '@civ-clone/base-leader-trait-aggression/Aggression/Friendly';
import Leader from '@civ-clone/core-civilization/Leader';
import Militaristic from '@civ-clone/base-leader-trait-militarism/Militarism/Militaristic';
import NormalAggression from '@civ-clone/base-leader-trait-aggression/Aggression/Normal';
import NormalDevelopment from '@civ-clone/base-leader-trait-development/Development/Normal';
import NormalMilitarism from '@civ-clone/base-leader-trait-militarism/Militarism/Normal';
import Perfectionist from '@civ-clone/base-leader-trait-development/Development/Perfectionist';
export type AttitudeTrait =
  | typeof Friendly
  | typeof NormalAggression
  | typeof Aggressive
  | typeof Perfectionist
  | typeof NormalDevelopment
  | typeof Expansionist
  | typeof Civilized
  | typeof NormalMilitarism
  | typeof Militaristic;
/**
 * The attitudes of the city states' leaders, on the three axes Civilization and Civilization II both give theirs:
 *  aggression, development and militarism. With one city to look after, most improve what they have.
 */
export declare const cityStateAttitudes: [
  typeof Leader,
  AttitudeTrait,
  AttitudeTrait,
  AttitudeTrait
][];
export default cityStateAttitudes;
