"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerStrategies = exports.registerReligion = exports.registerInfluence = exports.registerCityStates = void 0;
const added_1 = __importDefault(require("./added"));
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const registerCityStates_1 = __importDefault(require("./registerCityStates"));
exports.registerCityStates = registerCityStates_1.default;
const registerInfluence_1 = __importDefault(require("./registerInfluence"));
exports.registerInfluence = registerInfluence_1.default;
const registerReligion_1 = __importDefault(require("./registerReligion"));
exports.registerReligion = registerReligion_1.default;
const registerStrategies_1 = __importDefault(require("./registerStrategies"));
exports.registerStrategies = registerStrategies_1.default;
// The plugin loader imports this for its side effects, after the game's rule set: everything goes into the default game.
added_1.default.push(...(0, registerCityStates_1.default)(defaultGame_1.defaultGame));
(0, registerInfluence_1.default)(defaultGame_1.defaultGame);
(0, registerReligion_1.default)(defaultGame_1.defaultGame);
(0, registerStrategies_1.default)(defaultGame_1.defaultGame);
exports.default = registerCityStates_1.default;
//# sourceMappingURL=index.js.map