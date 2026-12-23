"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerEarthStartTiles = void 0;
const EarthStartTileRegistry_1 = require("@civ-clone/civ1-earth-generator/EarthStartTileRegistry");
const EarthStartTile_1 = __importDefault(require("@civ-clone/civ1-earth-generator/EarthStartTile"));
const added_1 = __importDefault(require("@civ-clone/city-states/added"));
const EarthStartTiles_1 = __importDefault(require("./EarthStartTiles"));
/** The Earth start tiles of `civilizations`, the city states the game didn't have. */
const registerEarthStartTiles = (earthStartTileRegistry = EarthStartTileRegistry_1.instance, civilizations = added_1.default) => earthStartTileRegistry.register(...EarthStartTiles_1.default
    .filter(([CivilizationType]) => civilizations.includes(CivilizationType))
    .map(([CivilizationType, startTiles]) => new EarthStartTile_1.default(CivilizationType, startTiles)));
exports.registerEarthStartTiles = registerEarthStartTiles;
exports.default = exports.registerEarthStartTiles;
//# sourceMappingURL=registerEarthStartTiles.js.map