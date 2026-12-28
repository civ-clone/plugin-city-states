"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.earthStartPlaces = void 0;
const Giblite_1 = __importDefault(require("@civ-clone/base-civilizations/Giblite/Giblite"));
const Hormuzi_1 = __importDefault(require("@civ-clone/base-civilizations/Hormuzi/Hormuzi"));
const Monegasque_1 = __importDefault(require("@civ-clone/base-civilizations/Monegasque/Monegasque"));
const Ragusan_1 = __importDefault(require("@civ-clone/base-civilizations/Ragusan/Ragusan"));
const Sidonian_1 = __importDefault(require("@civ-clone/base-civilizations/Sidonian/Sidonian"));
const Singaporean_1 = __importDefault(require("@civ-clone/base-civilizations/Singaporean/Singaporean"));
const Vatican_1 = __importDefault(require("@civ-clone/base-civilizations/Vatican/Vatican"));
const Venetian_1 = __importDefault(require("@civ-clone/base-civilizations/Venetian/Venetian"));
/**
 * Where each city state starts on Civilization II's Earth: its city, in degrees north and east. civ2-earth-generator finds
 *  the land for it on each of its maps. A start found earlier is kept clear of by the ones after it, so new ones go at the
 *  end. Any left too close to a neighbour's start doesn't play beside it, which `registerCivilizationAllowed` sees to.
 */
exports.earthStartPlaces = [
    // Monaco
    [Monegasque_1.default, 43.7, 7.4],
    // Byblos
    [Giblite_1.default, 34.1, 35.6],
    // Hormuz
    [Hormuzi_1.default, 27.1, 56.5],
    // Venice
    [Venetian_1.default, 45.4, 12.3],
    // Singapore
    [Singaporean_1.default, 1.4, 103.8],
    // Sidon
    [Sidonian_1.default, 33.6, 35.4],
    // Ragusa
    [Ragusan_1.default, 42.7, 18.1],
    // Vatican City
    [Vatican_1.default, 41.9, 12.5],
];
exports.default = exports.earthStartPlaces;
//# sourceMappingURL=earthStartPlaces.js.map