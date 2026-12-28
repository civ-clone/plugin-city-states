"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerLand = exports.landKeptOff = exports.isMilitary = exports.isLandOf = void 0;
const registerLand_1 = require("@civ-clone/city-states/registerLand");
var registerLand_2 = require("@civ-clone/city-states/registerLand");
Object.defineProperty(exports, "isLandOf", { enumerable: true, get: function () { return registerLand_2.isLandOf; } });
Object.defineProperty(exports, "isMilitary", { enumerable: true, get: function () { return registerLand_2.isMilitary; } });
Object.defineProperty(exports, "landKeptOff", { enumerable: true, get: function () { return registerLand_2.landKeptOff; } });
/** A city state's land in `game` (city-states' `registerLand`), which Civilization's rules ask of as a unit moves. */
const registerLand = (game) => (0, registerLand_1.registerLand)(game, 'city-states-civ1');
exports.registerLand = registerLand;
exports.default = exports.registerLand;
//# sourceMappingURL=registerLand.js.map