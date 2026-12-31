"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerBuilds = void 0;
const Build_1 = __importDefault(require("@civ-clone/core-city-build/Rules/Build"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Wonders_1 = require("@civ-clone/civ3/wonder/Wonders");
const cityStateOf_1 = require("@civ-clone/base-city-state/cityStateOf");
/** No city state builds the United Nations in `game`: it holds no elections, so nobody could be elected while it had them. */
const registerBuilds = (game) => game.rules.register(new Build_1.default('city-states-civ3:city/build/no-united-nations', Wonders_1.UnitedNations, new Criterion_1.default((city, Item) => Item === Wonders_1.UnitedNations && (0, cityStateOf_1.isCityState)(game, city.player())), new Effect_1.default(() => new Criterion_1.default(() => false))));
exports.registerBuilds = registerBuilds;
exports.default = exports.registerBuilds;
//# sourceMappingURL=registerBuilds.js.map