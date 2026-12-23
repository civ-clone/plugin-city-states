"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.earthStartTiles = void 0;
const Giblite_1 = __importDefault(require("@civ-clone/base-civilizations/Giblite/Giblite"));
const Hormuzi_1 = __importDefault(require("@civ-clone/base-civilizations/Hormuzi/Hormuzi"));
const Monegasque_1 = __importDefault(require("@civ-clone/base-civilizations/Monegasque/Monegasque"));
const Ragusan_1 = __importDefault(require("@civ-clone/base-civilizations/Ragusan/Ragusan"));
const Sidonian_1 = __importDefault(require("@civ-clone/base-civilizations/Sidonian/Sidonian"));
const Singaporean_1 = __importDefault(require("@civ-clone/base-civilizations/Singaporean/Singaporean"));
const Vatican_1 = __importDefault(require("@civ-clone/base-civilizations/Vatican/Vatican"));
const Venetian_1 = __importDefault(require("@civ-clone/base-civilizations/Venetian/Venetian"));
/**
 * Each city state's start on every Earth map: the Grassland, Plains or River nearest its city that no other start is on
 *  (or Forest, Hills or Tundra, with none of those near). Most are too close to a neighbour's start to play beside it,
 *  which `registerCivilizationAllowed` sees to.
 */
exports.earthStartTiles = [
    [
        Monegasque_1.default,
        {
            '80x50': { x: 35, y: 18 },
            '104x65': { x: 44, y: 23 },
            '128x80': { x: 56, y: 29 },
            'hex-odd-r/earth/56x36': { x: 24, y: 13 },
            'hex-odd-r/earth/66x42': { x: 28, y: 14 },
            'hex-odd-r/earth/80x52': { x: 35, y: 18 },
            'hex-odd-r/earth/104x64': { x: 45, y: 23 },
            'hex-odd-r/earth/128x80': { x: 56, y: 29 },
            'hex-odd-r/earth-civ5/56x36': { x: 29, y: 14 },
            'hex-odd-r/earth-civ5/66x42': { x: 30, y: 15 },
            'hex-odd-r/earth-civ5/80x52': { x: 35, y: 15 },
            'hex-odd-r/earth-civ5/104x64': { x: 48, y: 17 },
            'hex-odd-r/earth-civ5/128x80': { x: 62, y: 23 },
        },
    ],
    [
        Giblite_1.default,
        {
            '80x50': { x: 43, y: 21 },
            '104x65': { x: 56, y: 27 },
            '128x80': { x: 69, y: 34 },
            'hex-odd-r/earth/56x36': { x: 29, y: 15 },
            'hex-odd-r/earth/66x42': { x: 35, y: 17 },
            'hex-odd-r/earth/80x52': { x: 43, y: 22 },
            'hex-odd-r/earth/104x64': { x: 56, y: 27 },
            'hex-odd-r/earth/128x80': { x: 69, y: 34 },
            'hex-odd-r/earth-civ5/56x36': { x: 32, y: 13 },
            'hex-odd-r/earth-civ5/66x42': { x: 36, y: 16 },
            'hex-odd-r/earth-civ5/80x52': { x: 46, y: 19 },
            'hex-odd-r/earth-civ5/104x64': { x: 60, y: 24 },
            'hex-odd-r/earth-civ5/128x80': { x: 71, y: 31 },
        },
    ],
    [
        Hormuzi_1.default,
        {
            '80x50': { x: 48, y: 23 },
            '104x65': { x: 62, y: 30 },
            '128x80': { x: 77, y: 37 },
            'hex-odd-r/earth/56x36': { x: 34, y: 16 },
            'hex-odd-r/earth/66x42': { x: 40, y: 19 },
            'hex-odd-r/earth/80x52': { x: 48, y: 24 },
            'hex-odd-r/earth/104x64': { x: 63, y: 30 },
            'hex-odd-r/earth/128x80': { x: 77, y: 37 },
            'hex-odd-r/earth-civ5/56x36': { x: 35, y: 15 },
            'hex-odd-r/earth-civ5/66x42': { x: 41, y: 17 },
            'hex-odd-r/earth-civ5/80x52': { x: 50, y: 21 },
            'hex-odd-r/earth-civ5/104x64': { x: 65, y: 26 },
            'hex-odd-r/earth-civ5/128x80': { x: 79, y: 33 },
        },
    ],
    [
        Venetian_1.default,
        {
            '80x50': { x: 36, y: 17 },
            '104x65': { x: 46, y: 22 },
            '128x80': { x: 58, y: 28 },
            'hex-odd-r/earth/56x36': { x: 24, y: 11 },
            'hex-odd-r/earth/66x42': { x: 29, y: 14 },
            'hex-odd-r/earth/80x52': { x: 36, y: 18 },
            'hex-odd-r/earth/104x64': { x: 47, y: 22 },
            'hex-odd-r/earth/128x80': { x: 58, y: 28 },
            'hex-odd-r/earth-civ5/56x36': { x: 27, y: 15 },
            'hex-odd-r/earth-civ5/66x42': { x: 31, y: 16 },
            'hex-odd-r/earth-civ5/80x52': { x: 38, y: 18 },
            'hex-odd-r/earth-civ5/104x64': { x: 49, y: 15 },
            'hex-odd-r/earth-civ5/128x80': { x: 62, y: 20 },
        },
    ],
    [
        Singaporean_1.default,
        {
            '80x50': { x: 66, y: 29 },
            '104x65': { x: 86, y: 38 },
            '128x80': { x: 105, y: 47 },
            'hex-odd-r/earth/56x36': { x: 46, y: 20 },
            'hex-odd-r/earth/66x42': { x: 54, y: 24 },
            'hex-odd-r/earth/80x52': { x: 66, y: 30 },
            'hex-odd-r/earth/104x64': { x: 85, y: 37 },
            'hex-odd-r/earth/128x80': { x: 104, y: 47 },
            'hex-odd-r/earth-civ5/56x36': { x: 47, y: 22 },
            'hex-odd-r/earth-civ5/66x42': { x: 51, y: 21 },
            'hex-odd-r/earth-civ5/80x52': { x: 64, y: 31 },
            'hex-odd-r/earth-civ5/104x64': { x: 83, y: 40 },
            'hex-odd-r/earth-civ5/128x80': { x: 101, y: 49 },
        },
    ],
    [
        Sidonian_1.default,
        {
            '80x50': { x: 43, y: 20 },
            '104x65': { x: 56, y: 28 },
            '128x80': { x: 69, y: 33 },
            'hex-odd-r/earth/56x36': { x: 30, y: 14 },
            'hex-odd-r/earth/66x42': { x: 35, y: 18 },
            'hex-odd-r/earth/80x52': { x: 42, y: 21 },
            'hex-odd-r/earth/104x64': { x: 56, y: 26 },
            'hex-odd-r/earth/128x80': { x: 68, y: 33 },
            'hex-odd-r/earth-civ5/56x36': { x: 31, y: 14 },
            'hex-odd-r/earth-civ5/66x42': { x: 37, y: 16 },
            'hex-odd-r/earth-civ5/80x52': { x: 45, y: 20 },
            'hex-odd-r/earth-civ5/104x64': { x: 58, y: 25 },
            'hex-odd-r/earth-civ5/128x80': { x: 72, y: 31 },
        },
    ],
    [
        Ragusan_1.default,
        {
            '80x50': { x: 38, y: 17 },
            '104x65': { x: 48, y: 22 },
            '128x80': { x: 61, y: 28 },
            'hex-odd-r/earth/56x36': { x: 25, y: 11 },
            'hex-odd-r/earth/66x42': { x: 31, y: 15 },
            'hex-odd-r/earth/80x52': { x: 38, y: 18 },
            'hex-odd-r/earth/104x64': { x: 49, y: 22 },
            'hex-odd-r/earth/128x80': { x: 61, y: 27 },
            'hex-odd-r/earth-civ5/56x36': { x: 28, y: 15 },
            'hex-odd-r/earth-civ5/66x42': { x: 32, y: 16 },
            'hex-odd-r/earth-civ5/80x52': { x: 44, y: 16 },
            'hex-odd-r/earth-civ5/104x64': { x: 53, y: 22 },
            'hex-odd-r/earth-civ5/128x80': { x: 65, y: 24 },
        },
    ],
    [
        Vatican_1.default,
        {
            '80x50': { x: 36, y: 19 },
            '104x65': { x: 46, y: 24 },
            '128x80': { x: 57, y: 30 },
            'hex-odd-r/earth/56x36': { x: 24, y: 12 },
            'hex-odd-r/earth/66x42': { x: 30, y: 14 },
            'hex-odd-r/earth/80x52': { x: 36, y: 20 },
            'hex-odd-r/earth/104x64': { x: 47, y: 25 },
            'hex-odd-r/earth/128x80': { x: 58, y: 31 },
            'hex-odd-r/earth-civ5/56x36': { x: 29, y: 15 },
            'hex-odd-r/earth-civ5/66x42': { x: 33, y: 16 },
            'hex-odd-r/earth-civ5/80x52': { x: 43, y: 17 },
            'hex-odd-r/earth-civ5/104x64': { x: 54, y: 22 },
            'hex-odd-r/earth-civ5/128x80': { x: 64, y: 23 },
        },
    ],
];
exports.default = exports.earthStartTiles;
//# sourceMappingURL=EarthStartTiles.js.map