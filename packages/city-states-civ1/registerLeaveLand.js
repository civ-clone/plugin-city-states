"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerLeaveLand = void 0;
const registerLeaveLand_1 = require("@civ-clone/city-states/registerLeaveLand");
/** Computer players' military units leave a city state's land in `game` (city-states' `LeaveLand`). */
const registerLeaveLand = (game) => (0, registerLeaveLand_1.registerLeaveLand)(game, 'city-states-civ1');
exports.registerLeaveLand = registerLeaveLand;
exports.default = exports.registerLeaveLand;
//# sourceMappingURL=registerLeaveLand.js.map