"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerFromHome = exports.FROM_HOME_PRIORITY = void 0;
const Bombardment_1 = __importDefault(require("@civ-clone/civ3/computer-player/Strategies/Bombardment"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Leaders_1 = __importDefault(require("@civ-clone/civ3/computer-player/Strategies/Leaders"));
const Priority_1 = __importDefault(require("@civ-clone/core-strategy/Rules/Priority"));
const Priority_2 = __importDefault(require("@civ-clone/core-rule/Priority"));
const cityStateOf_1 = require("@civ-clone/base-city-state/cityStateOf");
/** Before it is told to keep home (`KEEPS_HOME_PRIORITY`). */
exports.FROM_HOME_PRIORITY = 800;
/**
 * What a city state's units do in `game` without leaving it, as Civilization III's other computer players have them: its
 *  great leaders are put to work, and its guns bombard an enemy in range. With nothing of the kind to do they keep home.
 */
const registerFromHome = (game) => game.rules.register(new Priority_1.default('city-states-civ3:strategy/priority/from-home', new Criterion_1.default((action, strategy) => [Bombardment_1.default, Leaders_1.default].some((Type) => strategy instanceof Type) &&
    (0, cityStateOf_1.isCityState)(game, action.player())), new Effect_1.default(() => new Priority_2.default(exports.FROM_HOME_PRIORITY))));
exports.registerFromHome = registerFromHome;
exports.default = exports.registerFromHome;
//# sourceMappingURL=registerFromHome.js.map