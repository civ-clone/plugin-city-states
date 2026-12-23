"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerNationalThemes = exports.borrowedThemes = void 0;
const AttributeRegistry_1 = require("@civ-clone/core-civilization/AttributeRegistry");
const Civilizations_1 = require("@civ-clone/civ1-civilization/Civilizations");
const Attribute_1 = __importDefault(require("@civ-clone/core-civilization/Attribute"));
const Giblite_1 = __importDefault(require("@civ-clone/base-civilizations/Giblite/Giblite"));
const Hormuzi_1 = __importDefault(require("@civ-clone/base-civilizations/Hormuzi/Hormuzi"));
const Monegasque_1 = __importDefault(require("@civ-clone/base-civilizations/Monegasque/Monegasque"));
const Ragusan_1 = __importDefault(require("@civ-clone/base-civilizations/Ragusan/Ragusan"));
const Sidonian_1 = __importDefault(require("@civ-clone/base-civilizations/Sidonian/Sidonian"));
const Singaporean_1 = __importDefault(require("@civ-clone/base-civilizations/Singaporean/Singaporean"));
const Vatican_1 = __importDefault(require("@civ-clone/base-civilizations/Vatican/Vatican"));
const Venetian_1 = __importDefault(require("@civ-clone/base-civilizations/Venetian/Venetian"));
const added_1 = __importDefault(require("@civ-clone/city-states/added"));
const registerNationalThemes_1 = require("@civ-clone/civ1-civilization/registerNationalThemes");
/**
 * Civ1's music has a national theme only for its own 14 civilizations, so until these have themes of their own
 *  (civ-clone/web-renderer#801), each borrows one of theirs.
 */
exports.borrowedThemes = new Map([
    [Monegasque_1.default, Civilizations_1.French],
    [Giblite_1.default, Civilizations_1.Babylonian],
    [Hormuzi_1.default, Civilizations_1.Babylonian],
    [Venetian_1.default, Civilizations_1.Roman],
    [Singaporean_1.default, Civilizations_1.Chinese],
    [Sidonian_1.default, Civilizations_1.Babylonian],
    [Ragusan_1.default, Civilizations_1.Roman],
    [Vatican_1.default, Civilizations_1.Roman],
]);
/** A national theme for each of `civilizations`, the city states the game didn't have. */
const registerNationalThemes = (attributeRegistry = AttributeRegistry_1.instance, civilizations = added_1.default) => [...exports.borrowedThemes]
    .filter(([CivilizationType]) => civilizations.includes(CivilizationType))
    .forEach(([CivilizationType, Lender]) => attributeRegistry.register(new Attribute_1.default(CivilizationType, 'nationalTheme', registerNationalThemes_1.nationalThemes.get(Lender))));
exports.registerNationalThemes = registerNationalThemes;
exports.default = exports.registerNationalThemes;
//# sourceMappingURL=registerNationalThemes.js.map