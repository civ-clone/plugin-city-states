"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerStayHome = exports.registerRelations = exports.registerLeaveLand = exports.registerLand = exports.registerGiftPrice = exports.register = void 0;
const EarthStartTileRegistry_1 = require("@civ-clone/civ1-earth-generator/EarthStartTileRegistry");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const AttributeRegistry_1 = require("@civ-clone/core-civilization/AttributeRegistry");
const added_1 = __importDefault(require("@civ-clone/city-states/added"));
const registerCivilizationAllowed_1 = __importDefault(require("@civ-clone/civ1-earth-generator/registerCivilizationAllowed"));
const registerEarthStartTiles_1 = __importDefault(require("./registerEarthStartTiles"));
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const registerGiftPrice_1 = __importDefault(require("./registerGiftPrice"));
exports.registerGiftPrice = registerGiftPrice_1.default;
const registerLand_1 = __importDefault(require("./registerLand"));
exports.registerLand = registerLand_1.default;
const registerLeaveLand_1 = __importDefault(require("./registerLeaveLand"));
exports.registerLeaveLand = registerLeaveLand_1.default;
const registerNationalThemes_1 = __importDefault(require("./registerNationalThemes"));
const registerRelations_1 = __importDefault(require("./registerRelations"));
exports.registerRelations = registerRelations_1.default;
const registerStayHome_1 = __importDefault(require("./registerStayHome"));
exports.registerStayHome = registerStayHome_1.default;
/**
 * What Civilization's rules need of each city state the add-on brought: a national theme, borrowed from one of
 *  Civilization's own civilizations, its real place on every Earth map, and the rule that keeps it off an Earth map beside
 *  a civilization that starts too close.
 */
const register = (game = {
    attributes: AttributeRegistry_1.instance,
    earthStartTiles: EarthStartTileRegistry_1.instance,
    rules: RuleRegistry_1.instance,
}, civilizations = added_1.default) => {
    (0, registerNationalThemes_1.default)(game.attributes, civilizations);
    (0, registerEarthStartTiles_1.default)(game.earthStartTiles, civilizations);
    (0, registerCivilizationAllowed_1.default)(civilizations, game.rules, game.earthStartTiles);
};
exports.register = register;
// The plugin loader imports this for its side effects, after the add-on. The rest need the whole game.
(0, exports.register)();
(0, registerRelations_1.default)(defaultGame_1.defaultGame);
(0, registerLand_1.default)(defaultGame_1.defaultGame);
(0, registerStayHome_1.default)(defaultGame_1.defaultGame);
(0, registerLeaveLand_1.default)(defaultGame_1.defaultGame);
(0, registerGiftPrice_1.default)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=index.js.map