"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerRelations = exports.WAR_GOES_ON = void 0;
const registerRelations_1 = require("@civ-clone/city-states/registerRelations");
const diplomacy_1 = __importDefault(require("./diplomacy"));
/** The id of the rule by which a battle puts off a city state's peace. */
exports.WAR_GOES_ON = (0, registerRelations_1.warGoesOn)('city-states-civ1');
/** War and peace with a city state in `game`, by Civilization's rules (city-states' `registerRelations`). */
const registerRelations = (game) => (0, registerRelations_1.registerRelations)(game, 'city-states-civ1', (0, diplomacy_1.default)(game));
exports.registerRelations = registerRelations;
exports.default = exports.registerRelations;
//# sourceMappingURL=registerRelations.js.map