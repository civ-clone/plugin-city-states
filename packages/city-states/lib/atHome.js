"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.insteadOf = exports.isPart = exports.isWonder = exports.improvementsIn = exports.SURE = exports.STRANDED_TURNS = exports.GUARD = exports.DEFENDERS = void 0;
const Palace_1 = __importDefault(require("@civ-clone/base-city-improvement-palace/Palace"));
const Part_1 = __importDefault(require("@civ-clone/core-spaceship/Part"));
const Unit_1 = __importDefault(require("@civ-clone/core-unit/Unit"));
const Wonder_1 = __importDefault(require("@civ-clone/core-wonder/Wonder"));
const capitalizationRules_1 = require("@civ-clone/base-city-improvement-capitalization/lib/capitalizationRules");
/** The fewest defenders a city state keeps in its city, and builds before anything else: it's all it has. */
exports.DEFENDERS = 2;
/** How many it has in its city before the city builds something else rather than one more it doesn't need. */
exports.GUARD = 4;
/** How many turns one of its units is stuck away from its city before it's disbanded. */
exports.STRANDED_TURNS = 10;
/** How many times stronger than an enemy its unit is before it attacks it. */
exports.SURE = 1.5;
const isA = (Type, item) => Object.prototype.isPrototypeOf.call(Type, item);
const cheapest = (items) => [...items].sort((a, b) => a.cost().value() - b.cost().value())[0];
/** The improvements among `available`, without Wonders and a Palace. */
const improvementsIn = (available) => available.filter((buildItem) => ![Unit_1.default, Wonder_1.default, Part_1.default, Palace_1.default].some((Type) => buildItem.item() === Type || isA(Type, buildItem.item())) && !(0, capitalizationRules_1.isCapitalization)(buildItem.item()));
exports.improvementsIn = improvementsIn;
/** Whether `item` is a Wonder. */
const isWonder = (item) => isA(Wonder_1.default, item);
exports.isWonder = isWonder;
/** Whether `item` is a part of a spaceship. */
const isPart = (item) => isA(Part_1.default, item);
exports.isPart = isPart;
/**
 * What a city state's city builds in place of `chosen`, the rule set's choice, or `null` to build that: never a part of a
 *  spaceship, and no more units than its guard, nor one it couldn't support. It's the cheapest improvement it could have. With
 *  none left it's the city's Capitalization, or a Wonder to put its shields in until there's an improvement again: more
 *  units would only cost it shields.
 */
const insteadOf = (chosen, available, { canFound, defenders, isDefender, isWorker, shields, short, undefended, }) => {
    var _a, _b, _c, _d;
    const isSpare = isA(Unit_1.default, chosen) &&
        !undefended &&
        (shields < 1 ||
            (isWorker(chosen) ? !canFound : !short && defenders >= exports.GUARD));
    if (!(0, exports.isPart)(chosen) && !isSpare) {
        return null;
    }
    const ofKind = (isKind) => cheapest(available.filter((buildItem) => isKind(buildItem.item())));
    return ((_d = (_c = (_b = (_a = cheapest((0, exports.improvementsIn)(available))) !== null && _a !== void 0 ? _a : ofKind(capitalizationRules_1.isCapitalization)) !== null && _b !== void 0 ? _b : ofKind(exports.isWonder)) !== null && _c !== void 0 ? _c : 
    // Something, rather than the part, or a worker that would cost the city a citizen and be lost.
    ((0, exports.isPart)(chosen) || isWorker(chosen) ? ofKind(isDefender) : undefined)) !== null && _d !== void 0 ? _d : null);
};
exports.insteadOf = insteadOf;
//# sourceMappingURL=atHome.js.map