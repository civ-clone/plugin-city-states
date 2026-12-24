"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerInfluence = exports.ownTypes = void 0;
const numbers_1 = require("./numbers");
const CityStateTypes_1 = require("./CityStateTypes");
const presents_1 = require("@civ-clone/base-city-state-influence/presents");
const InfluenceNumber_1 = __importDefault(require("@civ-clone/base-city-state-influence/Rules/InfluenceNumber"));
const BonusGrowth_1 = __importDefault(require("@civ-clone/base-city-state-influence/Rules/BonusGrowth"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const GiftWorth_1 = __importDefault(require("@civ-clone/base-city-state-influence/Rules/GiftWorth"));
const GiftsOffered_1 = __importDefault(require("@civ-clone/base-city-state-influence/Rules/GiftsOffered"));
const Gold_1 = __importDefault(require("@civ-clone/base-city-yield-gold/Gold"));
const Luxuries_1 = __importDefault(require("@civ-clone/base-city-yield-luxuries/Luxuries"));
const Present_1 = __importDefault(require("@civ-clone/base-city-state-influence/Rules/Present"));
const Production_1 = __importDefault(require("@civ-clone/base-terrain-yield-production/Production"));
const Research_1 = __importDefault(require("@civ-clone/base-city-yield-research/Research"));
const CityStateType_1 = require("@civ-clone/base-city-state-influence/CityStateType");
const registerCityStateInfluence_1 = require("@civ-clone/base-city-state-influence/registerCityStateInfluence");
const bonuses_1 = require("@civ-clone/base-city-state-influence/bonuses");
/** The types the add-on has of its own. */
exports.ownTypes = [
    CityStateTypes_1.ScienceCityState,
    CityStateTypes_1.GoldCityState,
    CityStateTypes_1.ProductionCityState,
    CityStateTypes_1.LuxuriesCityState,
];
/**
 * City states' friends and allies in `game` (base-city-state-influence), with the add-on's numbers, the gold each gives as
 *  a player meets it (`welcome`), and the add-on's types: Science,
 *  Gold and Production in the capital, and Luxuries, one happier citizen, in the largest cities.
 */
const registerInfluence = (game) => {
    const capital = { kind: 'capital' };
    (0, registerCityStateInfluence_1.registerCityStateInfluence)(game);
    game.classes.register(...exports.ownTypes);
    game.extension(CityStateType_1.cityStateTypes).register(...exports.ownTypes);
    game.rules.register(...Object.entries(numbers_1.influenceNumbers).map(([name, value]) => new InfluenceNumber_1.default(`city-states:influence/${name}`, new Criterion_1.default((asked) => asked === name), new Effect_1.default(() => value))), new GiftsOffered_1.default('city-states:gifts-offered', new Effect_1.default(() => numbers_1.gifts.map(([gold]) => gold))), new GiftWorth_1.default('city-states:gift-worth', new Effect_1.default((gold, lately) => {
        var _a, _b;
        return ((_b = (_a = numbers_1.gifts.find(([offered]) => offered === gold)) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : 0) *
            numbers_1.REPEATED_GIFT ** lately;
    })), new Present_1.default('city-states:present/welcome', new Criterion_1.default((occasion) => occasion === 'met'), new Effect_1.default((_, player, cityState) => (0, presents_1.goldPresent)(game, player, (0, presents_1.metEarlier)(game, player, cityState) === 0
        ? numbers_1.welcome.first
        : numbers_1.welcome.later))), new BonusGrowth_1.default('city-states:bonus-growth', new Effect_1.default((player) => {
        const [research] = game.playerResearch.getBy('player', player), all = game.advances.length;
        return research === undefined || all === 0
            ? 0
            : Math.min(numbers_1.GROWTH_STEPS, Math.floor((numbers_1.GROWTH_STEPS * research.complete().length) / all));
    })), ...(0, bonuses_1.yieldBonus)(game, CityStateTypes_1.ScienceCityState, Research_1.default, {
        friend: 2,
        ally: 5,
        cities: capital,
    }), ...(0, bonuses_1.yieldBonus)(game, CityStateTypes_1.GoldCityState, Gold_1.default, {
        friend: 2,
        ally: 5,
        cities: capital,
    }), ...(0, bonuses_1.yieldBonus)(game, CityStateTypes_1.ProductionCityState, Production_1.default, {
        friend: 2,
        ally: 4,
        cities: capital,
    }), ...(0, bonuses_1.yieldBonus)(game, CityStateTypes_1.LuxuriesCityState, Luxuries_1.default, {
        friend: 2,
        ally: 2,
        cities: { kind: 'largest', friend: 2, ally: 4 },
    }));
};
exports.registerInfluence = registerInfluence;
exports.default = exports.registerInfluence;
//# sourceMappingURL=registerInfluence.js.map