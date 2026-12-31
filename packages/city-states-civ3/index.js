"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerRelations = exports.registerGiftPrice = exports.registerFromHome = exports.registerBuilds = exports.register = exports.KEEPS_HOME_PRIORITY = void 0;
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const registerBuilds_1 = __importDefault(require("./registerBuilds"));
exports.registerBuilds = registerBuilds_1.default;
const registerFromHome_1 = __importDefault(require("./registerFromHome"));
exports.registerFromHome = registerFromHome_1.default;
const registerGiftPrice_1 = __importDefault(require("./registerGiftPrice"));
exports.registerGiftPrice = registerGiftPrice_1.default;
const registerLand_1 = require("@civ-clone/city-states/registerLand");
const registerLeaveLand_1 = require("@civ-clone/city-states/registerLeaveLand");
const registerRelations_1 = __importDefault(require("./registerRelations"));
exports.registerRelations = registerRelations_1.default;
const registerStayHome_1 = require("@civ-clone/city-states/registerStayHome");
const PREFIX = 'city-states-civ3';
/**
 * Ahead of the errands of Civilization III's own computer players, which come before their other strategies (`High`, 1000):
 *  a city state sends nobody out to a colony, to build a Radar Tower or to stand guard elsewhere.
 */
exports.KEEPS_HOME_PRIORITY = 900;
/** What Civilization III's rules need of the add-on's city states. The rules have no Earth, and no national music. */
const register = (game) => {
    (0, registerRelations_1.default)(game);
    (0, registerLand_1.registerLand)(game, PREFIX);
    (0, registerStayHome_1.registerStayHome)(game, PREFIX, exports.KEEPS_HOME_PRIORITY);
    (0, registerLeaveLand_1.registerLeaveLand)(game, PREFIX, exports.KEEPS_HOME_PRIORITY);
    (0, registerFromHome_1.default)(game);
    (0, registerBuilds_1.default)(game);
    (0, registerGiftPrice_1.default)(game);
};
exports.register = register;
// The plugin loader imports this for its side effects, after the add-on.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=index.js.map