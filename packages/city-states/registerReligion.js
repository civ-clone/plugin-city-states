"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerReligion = void 0;
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const FoundsReligions_1 = __importDefault(require("@civ-clone/core-religion/Rules/FoundsReligions"));
const cityStateOf_1 = require("@civ-clone/base-city-state/cityStateOf");
/**
 * City states found no pantheon and no religion in `game`, and don't count towards how many religions the world can
 *  have. Only the Religion add-on asks: without it, this changes nothing.
 */
const registerReligion = (game) => {
    game.rules.register(new FoundsReligions_1.default('city-states:religion/founds-none', new Criterion_1.default((player) => (0, cityStateOf_1.isCityState)(game, player)), new Effect_1.default(() => false)));
};
exports.registerReligion = registerReligion;
exports.default = exports.registerReligion;
//# sourceMappingURL=registerReligion.js.map