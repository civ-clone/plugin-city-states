"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerRelations = exports.registerGiftPrice = exports.register = void 0;
const EarthStartPlaceRegistry_1 = require("@civ-clone/core-world-generator/EarthStartPlaceRegistry");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const EarthStartPlace_1 = __importDefault(require("@civ-clone/core-world-generator/EarthStartPlace"));
const added_1 = __importDefault(require("@civ-clone/city-states/added"));
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const earthStartPlaces_1 = __importDefault(require("./earthStartPlaces"));
const registerCivilizationAllowed_1 = __importDefault(require("@civ-clone/civ2-earth-generator/registerCivilizationAllowed"));
const registerGiftPrice_1 = __importDefault(require("./registerGiftPrice"));
exports.registerGiftPrice = registerGiftPrice_1.default;
const registerLand_1 = require("@civ-clone/city-states/registerLand");
const registerLeaveLand_1 = require("@civ-clone/city-states/registerLeaveLand");
const registerRelations_1 = __importDefault(require("./registerRelations"));
exports.registerRelations = registerRelations_1.default;
const registerStayHome_1 = require("@civ-clone/city-states/registerStayHome");
/**
 * What Civilization II's rules need of each city state the add-on brought: its real place on the Earth, and the rule that
 *  keeps it off an Earth beside a civilization that starts too close. They have no national music.
 */
const register = (game = {
    earthStartPlaces: EarthStartPlaceRegistry_1.instance,
    rules: RuleRegistry_1.instance,
}, civilizations = added_1.default) => {
    game.earthStartPlaces.register(...earthStartPlaces_1.default
        .filter(([CivilizationType]) => civilizations.includes(CivilizationType))
        .map(([CivilizationType, latitude, longitude]) => new EarthStartPlace_1.default(CivilizationType, latitude, longitude)));
    (0, registerCivilizationAllowed_1.default)(civilizations, game.rules, game.earthStartPlaces);
};
exports.register = register;
// The plugin loader imports this for its side effects, after the add-on. The rest need the whole game.
(0, exports.register)();
(0, registerRelations_1.default)(defaultGame_1.defaultGame);
(0, registerLand_1.registerLand)(defaultGame_1.defaultGame, 'city-states-civ2');
(0, registerStayHome_1.registerStayHome)(defaultGame_1.defaultGame, 'city-states-civ2');
(0, registerLeaveLand_1.registerLeaveLand)(defaultGame_1.defaultGame, 'city-states-civ2');
(0, registerGiftPrice_1.default)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=index.js.map