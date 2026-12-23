"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.insteadOf = exports.SURE = exports.STRANDED_TURNS = exports.GUARD = exports.DEFENDERS = void 0;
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
/**
 * What a city state's city builds in place of `chosen`, the rule set's choice, or `null` to build that: never a part of a
 *  spaceship, and no more units than its guard while there's an improvement it could have. Not a Wonder, which the rule
 *  set chooses when the city could use one and finish it.
 */
const insteadOf = (chosen, available, { defenders, isDefender, isWorker, short }) => {
    var _a, _b, _c;
    const isPart = isA(Part_1.default, chosen), isSpare = isA(Unit_1.default, chosen) && !isWorker(chosen) && !short && defenders >= exports.GUARD;
    if (!isPart && !isSpare) {
        return null;
    }
    const buildings = available.filter((buildItem) => ![Unit_1.default, Wonder_1.default, Part_1.default, Palace_1.default].some((Type) => buildItem.item() === Type || isA(Type, buildItem.item())));
    return ((_c = (_b = (_a = cheapest(buildings.filter((buildItem) => !(0, capitalizationRules_1.isCapitalization)(buildItem.item())))) !== null && _a !== void 0 ? _a : cheapest(buildings)) !== null && _b !== void 0 ? _b : 
    // Something, rather than the part.
    (isPart
        ? cheapest(available.filter((buildItem) => isDefender(buildItem.item())))
        : undefined)) !== null && _c !== void 0 ? _c : null);
};
exports.insteadOf = insteadOf;
//# sourceMappingURL=atHome.js.map