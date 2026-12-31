"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerRelations = void 0;
const AllianceAgainstTerm_1 = __importDefault(require("@civ-clone/base-deal-term-alliance-against/AllianceAgainstTerm"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const EmbargoTerm_1 = __importDefault(require("@civ-clone/base-deal-term-embargo/EmbargoTerm"));
const MutualProtectionTerm_1 = __importDefault(require("@civ-clone/base-deal-term-mutual-protection/MutualProtectionTerm"));
const TermAvailable_1 = __importDefault(require("@civ-clone/core-deal/Rules/TermAvailable"));
const diplomacy_1 = __importDefault(require("./diplomacy"));
const cityStateOf_1 = require("@civ-clone/base-city-state/cityStateOf");
const registerRelations_1 = require("@civ-clone/city-states/registerRelations");
// Whom a term that takes sides is about: the two who sign it, and whoever it's against.
const sidesOf = (term) => term instanceof AllianceAgainstTerm_1.default || term instanceof EmbargoTerm_1.default
    ? [term.from(), term.to(), term.against()]
    : term instanceof MutualProtectionTerm_1.default
        ? [term.from(), term.to()]
        : null;
/**
 * War and peace with a city state in `game`, by Civilization III's rules (city-states' `registerRelations`). Those have
 *  pacts, alliances and embargoes besides, with the Deals add-on: a city state takes no side, so it signs none, and none
 *  is signed against one, as whoever joined a war on it would break a peace it makes again at once.
 */
const registerRelations = (game) => {
    game.rules.register(new TermAvailable_1.default('city-states-civ3:term/available/city-states-take-no-side', new Criterion_1.default((term) => { var _a, _b; return (_b = (_a = sidesOf(term)) === null || _a === void 0 ? void 0 : _a.some((player) => (0, cityStateOf_1.isCityState)(game, player))) !== null && _b !== void 0 ? _b : false; }), new Effect_1.default(() => false)));
    (0, registerRelations_1.registerRelations)(game, 'city-states-civ3', (0, diplomacy_1.default)(game));
};
exports.registerRelations = registerRelations;
exports.default = exports.registerRelations;
//# sourceMappingURL=registerRelations.js.map