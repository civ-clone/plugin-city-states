/** The faith a Faith city state gives a friend's capital, and its ally's: a Shrine's, and twice that. It grows as others' do. */
export declare const FAITH_GIVEN: {
  friend: number;
  ally: number;
};
/** How much less influence fades each turn with Shared Altars: half of what it does. */
export declare const SHARED_ALTARS_DRIFT: number;
/**
 * How much a computer player wants Shared Altars, beside Religion's own beliefs (most are 1), for each city state still
 *  standing that it has met, and at most: with none, it does nothing.
 */
export declare const SHARED_ALTARS_WEIGHT = 0.4;
export declare const SHARED_ALTARS_WEIGHT_MOST = 1.6;
/** How much more a computer player that founded a religion wants a Faith city state's friendship: 1 is as much as most. */
export declare const FOUNDER_WORTH = 0.5;
