"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerStrategies = void 0;
const LeaderScale_1 = require("@civ-clone/core-civilization/LeaderScale");
const CityStateTypes_1 = require("./CityStateTypes");
const CityStateTypeWorth_1 = __importDefault(require("./Rules/CityStateTypeWorth"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const SendGifts_1 = __importDefault(require("./Strategies/SendGifts"));
const registerInfluence_1 = require("./registerInfluence");
const playerPlace_1 = require("@civ-clone/base-leader-personality/lib/playerPlace");
/**
 * Computer players court city states in `game` (`SendGifts`). A leader who develops the cities it has wants Science and
 *  Production more than most, a militaristic one Production, and anyone with many cities to keep happy Luxuries.
 */
const registerStrategies = (game) => {
    const worth = (id, types, value) => new CityStateTypeWorth_1.default(`city-states:type-worth/${id}`, new Criterion_1.default((Type) => types.includes(Type)), new Effect_1.default((Type, player) => value(player)));
    game.rules.register(worth('own', registerInfluence_1.ownTypes, () => 1), worth('developer', [CityStateTypes_1.ScienceCityState, CityStateTypes_1.ProductionCityState], (player) => Math.max(0, -(0, playerPlace_1.playerPlace)(game.traits, player, LeaderScale_1.DevelopmentScale)) / 2), worth('militaristic', [CityStateTypes_1.ProductionCityState], (player) => Math.max(0, (0, playerPlace_1.playerPlace)(game.traits, player, LeaderScale_1.MilitarismScale)) / 2), worth('many-cities', [CityStateTypes_1.LuxuriesCityState], (player) => Math.min(1, game.cities.getByPlayer(player).length / 12)));
    game.strategies.register(new SendGifts_1.default(game));
};
exports.registerStrategies = registerStrategies;
exports.default = exports.registerStrategies;
//# sourceMappingURL=registerStrategies.js.map