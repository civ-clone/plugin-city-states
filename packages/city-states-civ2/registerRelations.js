"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerRelations = void 0;
const ConductsDiplomacy_1 = __importDefault(require("@civ-clone/civ2-diplomacy/Rules/ConductsDiplomacy"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const diplomacy_1 = __importDefault(require("./diplomacy"));
const cityStateOf_1 = require("@civ-clone/base-city-state/cityStateOf");
const registerRelations_1 = require("@civ-clone/city-states/registerRelations");
/**
 * War and peace with a city state in `game`, by Civilization II's rules (city-states' `registerRelations`), whose computer
 *  players otherwise make alliances and wars as their units meet, count border incidents, call for audiences, and lose
 *  contact as time passes. A city state does none of that, and no one does with it (`ConductsDiplomacy`): it is at peace
 *  with everyone it meets until one of them goes to war with it. Going to war with it costs a player's reputation what
 *  breaking any peace does, and a Senate has its say.
 */
const registerRelations = (game) => {
    game.rules.register(new ConductsDiplomacy_1.default('city-states-civ2:player/conducts-diplomacy/not-city-states', new Criterion_1.default((one, other) => (0, cityStateOf_1.isCityState)(game, one) || (0, cityStateOf_1.isCityState)(game, other)), new Effect_1.default(() => false)));
    (0, registerRelations_1.registerRelations)(game, 'city-states-civ2', (0, diplomacy_1.default)(game));
};
exports.registerRelations = registerRelations;
exports.default = exports.registerRelations;
//# sourceMappingURL=registerRelations.js.map