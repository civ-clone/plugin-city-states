"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FOUNDER_WORTH = exports.SHARED_ALTARS_WEIGHT_MOST = exports.SHARED_ALTARS_WEIGHT = exports.SHARED_ALTARS_DRIFT = exports.FAITH_GIVEN = void 0;
const numbers_1 = require("@civ-clone/city-states/numbers");
/** The faith a Faith city state gives a friend's capital, and its ally's: a Shrine's, and twice that. It grows as others' do. */
exports.FAITH_GIVEN = { friend: 2, ally: 4 };
/** How much less influence fades each turn with Shared Altars: half of what it does. */
exports.SHARED_ALTARS_DRIFT = numbers_1.influenceNumbers.drift / 2;
/**
 * How much a computer player wants Shared Altars, beside Religion's own beliefs (most are 1), for each city state still
 *  standing that it has met, and at most: with none, it does nothing.
 */
exports.SHARED_ALTARS_WEIGHT = 0.4;
exports.SHARED_ALTARS_WEIGHT_MOST = 1.6;
/** How much more a computer player that founded a religion wants a Faith city state's friendship: 1 is as much as most. */
exports.FOUNDER_WORTH = 0.5;
//# sourceMappingURL=numbers.js.map