"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.diplomacy = void 0;
const standing_1 = require("@civ-clone/civ2-diplomacy/lib/standing");
const effects_1 = require("@civ-clone/civ2-diplomacy/lib/effects");
const EndTreatyTerm_1 = __importDefault(require("@civ-clone/base-deal-term-end-treaty/EndTreatyTerm"));
const War_1 = __importDefault(require("@civ-clone/base-diplomacy-declaration-war/War"));
const WarTerm_1 = __importDefault(require("@civ-clone/base-deal-term-war/WarTerm"));
const declareWar_1 = require("@civ-clone/base-diplomacy/lib/declareWar");
const dependenciesOf_1 = __importDefault(require("@civ-clone/civ2-diplomacy/lib/dependenciesOf"));
const turnStart_1 = require("@civ-clone/civ2-diplomacy/lib/rules/turnStart");
const readers_1 = __importDefault(require("@civ-clone/civ2-diplomacy/lib/readers"));
const senate_1 = require("@civ-clone/civ2-diplomacy/lib/senate");
/** Civilization II's diplomacy, as relations with a city state and its computer players' wars on one ask it. */
const diplomacy = (game) => {
    const dependencies = (0, dependenciesOf_1.default)(game), { nuclear } = (0, readers_1.default)(dependencies);
    return {
        // A peace, or the alliance that stands on one: a ceasefire isn't one.
        atPeace: (player, other) => (0, standing_1.atPeace)(dependencies, player, other),
        // As two computer players make it, which ends any war too. A city state's own attack ends the peace, which is made again
        //  at once, and then puts a war in force behind it (`forceWar`), so that is ended as the next turn starts
        //  (`registerRelations`' `keep-peace`): it would be there still if that peace ended.
        makePeace: (player, other) => {
            if (!(0, standing_1.atPeace)(dependencies, player, other) ||
                (0, declareWar_1.activeDeclarations)(dependencies, War_1.default, player, other).length > 0) {
                (0, effects_1.makeTreatyPeace)(dependencies, player, other);
            }
        },
        // As when their units meet (`civsMeet`): with no declaration, so at no cost to its reputation.
        goToWar: (player, cityState) => {
            (0, effects_1.declareWarQuietly)(dependencies, player, cityState);
            game.engine.emit('civ2-diplomacy:computers-went-to-war', player, cityState);
        },
        isAggressive: (player) => (0, standing_1.attack)(dependencies, player) > 0,
        isRestrained: (player) => (0, senate_1.senateGovernment)(dependencies, player) !== 'none',
        strength: (player) => (0, standing_1.strength)(dependencies, player),
        wouldWin: (player, cityState) => (0, turnStart_1.feelsSecure)(dependencies, player, cityState, nuclear),
        brokenBy: (term) => term instanceof EndTreatyTerm_1.default
            ? term.with()
            : term instanceof WarTerm_1.default
                ? term.against()
                : null,
        // Its computer players ask for an audience of their own only with those they deal with (`ConductsDiplomacy`).
        isUnasked: () => false,
    };
};
exports.diplomacy = diplomacy;
exports.default = exports.diplomacy;
//# sourceMappingURL=diplomacy.js.map