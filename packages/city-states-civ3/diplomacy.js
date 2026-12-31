"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.diplomacy = void 0;
const standing_1 = require("@civ-clone/civ3/diplomacy/lib/standing");
const declareWar_1 = require("@civ-clone/civ3/diplomacy/lib/declareWar");
const warCall_1 = require("@civ-clone/civ3/diplomacy/lib/warCall");
const EndTreatyTerm_1 = __importDefault(require("@civ-clone/base-deal-term-end-treaty/EndTreatyTerm"));
const registerRules_1 = require("@civ-clone/civ3/diplomacy/registerRules");
const wouldGoToWar_1 = __importDefault(require("@civ-clone/civ3/diplomacy/lib/wouldGoToWar"));
/** Civilization III's diplomacy, as relations with a city state and its computer players' wars on one ask it. */
const diplomacy = (game) => {
    const dependencies = (0, registerRules_1.dependenciesOf)(game);
    return {
        atPeace: (player, other) => (0, standing_1.atPeace)(dependencies, player, other),
        makePeace: (player, other) => (0, declareWar_1.makePeace)(dependencies, player, other),
        goToWar: (player, cityState) => (0, declareWar_1.declareWar)(dependencies, player, cityState),
        isAggressive: (player) => (0, standing_1.mood)(dependencies, player) > 0,
        isRestrained: (player) => (0, standing_1.republican)(dependencies, player),
        strength: (player) => (0, standing_1.power)(dependencies, player),
        wouldWin: (player, cityState) => (0, wouldGoToWar_1.default)(dependencies, player, cityState),
        // An alliance against a city state would break its peace too, but there can be none (`registerRelations`).
        brokenBy: (term) => term instanceof EndTreatyTerm_1.default ? term.with() : null,
        // A city state's own call to join its war (`callToWar`), which no one asked for.
        isUnasked: (negotiation, player, cityState) => (0, warCall_1.pendingCalls)(dependencies, cityState, player).length > 0 ||
            (0, warCall_1.warCallIn)(dependencies, negotiation) !== null,
    };
};
exports.diplomacy = diplomacy;
exports.default = exports.diplomacy;
//# sourceMappingURL=diplomacy.js.map