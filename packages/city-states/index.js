"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerCityStates = void 0;
const added_1 = __importDefault(require("./added"));
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const registerCityStates_1 = __importDefault(require("./registerCityStates"));
exports.registerCityStates = registerCityStates_1.default;
// The plugin loader imports this for its side effects, after the game's rule set: everything goes into the default game.
added_1.default.push(...(0, registerCityStates_1.default)(defaultGame_1.defaultGame));
exports.default = registerCityStates_1.default;
//# sourceMappingURL=index.js.map