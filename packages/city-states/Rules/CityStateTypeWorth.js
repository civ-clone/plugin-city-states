"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CityStateTypeWorth = void 0;
const Rule_1 = __importDefault(require("@civ-clone/core-rule/Rule"));
/**
 * How much computer player `player` wants the friendship of a city state of `Type`: 1 for one it wants as much as most.
 *  The answers are added up, and one it wants 0 or less of gets no gift. A package that adds a type says what it's worth.
 */
class CityStateTypeWorth extends Rule_1.default {
}
exports.CityStateTypeWorth = CityStateTypeWorth;
exports.default = CityStateTypeWorth;
//# sourceMappingURL=CityStateTypeWorth.js.map