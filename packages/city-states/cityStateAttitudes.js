"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.cityStateAttitudes = void 0;
const Abdalonymus_1 = __importDefault(require("@civ-clone/base-civilizations/Sidonian/Leaders/Abdalonymus"));
const Ahiram_1 = __importDefault(require("@civ-clone/base-civilizations/Giblite/Leaders/Ahiram"));
const AlbertIOfMonaco_1 = __importDefault(require("@civ-clone/base-civilizations/Monegasque/Leaders/AlbertIOfMonaco"));
const Amoashtart_1 = __importDefault(require("@civ-clone/base-civilizations/Sidonian/Leaders/Amoashtart"));
const BahauddinAyaz_1 = __importDefault(require("@civ-clone/base-civilizations/Hormuzi/Leaders/BahauddinAyaz"));
const EnricoDandolo_1 = __importDefault(require("@civ-clone/base-civilizations/Venetian/Leaders/EnricoDandolo"));
const EshmunazarII_1 = __importDefault(require("@civ-clone/base-civilizations/Sidonian/Leaders/EshmunazarII"));
const FrancescoFoscari_1 = __importDefault(require("@civ-clone/base-civilizations/Venetian/Leaders/FrancescoFoscari"));
const JohnXXIII_1 = __importDefault(require("@civ-clone/base-civilizations/Vatican/Leaders/JohnXXIII"));
const JuliusII_1 = __importDefault(require("@civ-clone/base-civilizations/Vatican/Leaders/JuliusII"));
const LeeKuanYew_1 = __importDefault(require("@civ-clone/base-civilizations/Singaporean/Leaders/LeeKuanYew"));
const LouiseHippolyte_1 = __importDefault(require("@civ-clone/base-civilizations/Monegasque/Leaders/LouiseHippolyte"));
const PietroIIOrseolo_1 = __importDefault(require("@civ-clone/base-civilizations/Venetian/Leaders/PietroIIOrseolo"));
const PiusXI_1 = __importDefault(require("@civ-clone/base-civilizations/Vatican/Leaders/PiusXI"));
const RainierIII_1 = __importDefault(require("@civ-clone/base-civilizations/Monegasque/Leaders/RainierIII"));
const RectorOfRagusa_1 = __importDefault(require("@civ-clone/base-civilizations/Ragusan/Leaders/RectorOfRagusa"));
const RibHadda_1 = __importDefault(require("@civ-clone/base-civilizations/Giblite/Leaders/RibHadda"));
const SaifAdDin_1 = __importDefault(require("@civ-clone/base-civilizations/Hormuzi/Leaders/SaifAdDin"));
const SangNilaUtama_1 = __importDefault(require("@civ-clone/base-civilizations/Singaporean/Leaders/SangNilaUtama"));
const TuranShah_1 = __importDefault(require("@civ-clone/base-civilizations/Hormuzi/Leaders/TuranShah"));
const Yehawmilk_1 = __importDefault(require("@civ-clone/base-civilizations/Giblite/Leaders/Yehawmilk"));
const YusofIshak_1 = __importDefault(require("@civ-clone/base-civilizations/Singaporean/Leaders/YusofIshak"));
const Aggressive_1 = __importDefault(require("@civ-clone/base-leader-trait-aggression/Aggression/Aggressive"));
const Civilized_1 = __importDefault(require("@civ-clone/base-leader-trait-militarism/Militarism/Civilized"));
const Friendly_1 = __importDefault(require("@civ-clone/base-leader-trait-aggression/Aggression/Friendly"));
const Militaristic_1 = __importDefault(require("@civ-clone/base-leader-trait-militarism/Militarism/Militaristic"));
const Normal_1 = __importDefault(require("@civ-clone/base-leader-trait-aggression/Aggression/Normal"));
const Normal_2 = __importDefault(require("@civ-clone/base-leader-trait-development/Development/Normal"));
const Normal_3 = __importDefault(require("@civ-clone/base-leader-trait-militarism/Militarism/Normal"));
const Perfectionist_1 = __importDefault(require("@civ-clone/base-leader-trait-development/Development/Perfectionist"));
/**
 * The attitudes of the city states' leaders, on the three axes Civilization and Civilization II both give theirs:
 *  aggression, development and militarism. With one city to look after, most improve what they have.
 */
exports.cityStateAttitudes = [
    [LouiseHippolyte_1.default, Friendly_1.default, Perfectionist_1.default, Civilized_1.default],
    [AlbertIOfMonaco_1.default, Friendly_1.default, Perfectionist_1.default, Civilized_1.default],
    [RainierIII_1.default, Normal_1.default, Perfectionist_1.default, Civilized_1.default],
    [Ahiram_1.default, Normal_1.default, Perfectionist_1.default, Normal_3.default],
    [RibHadda_1.default, Friendly_1.default, Perfectionist_1.default, Normal_3.default],
    [Yehawmilk_1.default, Friendly_1.default, Perfectionist_1.default, Civilized_1.default],
    [BahauddinAyaz_1.default, Normal_1.default, Perfectionist_1.default, Militaristic_1.default],
    [TuranShah_1.default, Normal_1.default, Perfectionist_1.default, Normal_3.default],
    [SaifAdDin_1.default, Friendly_1.default, Perfectionist_1.default, Normal_3.default],
    [PietroIIOrseolo_1.default, Normal_1.default, Perfectionist_1.default, Normal_3.default],
    [EnricoDandolo_1.default, Aggressive_1.default, Normal_2.default, Militaristic_1.default],
    [FrancescoFoscari_1.default, Aggressive_1.default, Perfectionist_1.default, Militaristic_1.default],
    [LeeKuanYew_1.default, Normal_1.default, Perfectionist_1.default, Normal_3.default],
    [YusofIshak_1.default, Friendly_1.default, Perfectionist_1.default, Civilized_1.default],
    [SangNilaUtama_1.default, Normal_1.default, Normal_2.default, Normal_3.default],
    [EshmunazarII_1.default, Normal_1.default, Perfectionist_1.default, Normal_3.default],
    [Amoashtart_1.default, Friendly_1.default, Perfectionist_1.default, Civilized_1.default],
    [Abdalonymus_1.default, Friendly_1.default, Perfectionist_1.default, Civilized_1.default],
    [RectorOfRagusa_1.default, Friendly_1.default, Perfectionist_1.default, Civilized_1.default],
    [JohnXXIII_1.default, Friendly_1.default, Perfectionist_1.default, Civilized_1.default],
    [JuliusII_1.default, Aggressive_1.default, Perfectionist_1.default, Militaristic_1.default],
    [PiusXI_1.default, Normal_1.default, Perfectionist_1.default, Civilized_1.default],
];
exports.default = exports.cityStateAttitudes;
//# sourceMappingURL=cityStateAttitudes.js.map