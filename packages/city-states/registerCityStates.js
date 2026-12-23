"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerCityStates = void 0;
const Attribute_1 = __importDefault(require("@civ-clone/core-civilization/Attribute"));
const CityName_1 = __importDefault(require("@civ-clone/core-civilization/CityName"));
const cityStateAttitudes_1 = __importDefault(require("./cityStateAttitudes"));
const CityState_1 = require("@civ-clone/base-city-state/CityState");
const roster_1 = require("@civ-clone/base-civilizations/roster");
const registerCityStates_1 = require("@civ-clone/base-city-state/registerCityStates");
/**
 * City states in `game`: what holds one to its single city (base-city-state), and the eight nations that only ever play
 *  as one, with their leaders, attributes and attitudes, and their city's name. They go in the game's list of city
 *  states, not among its civilizations, so none is drawn for an ordinary player. Returns those added.
 *
 * Another civilization may have a city state's name among its own cities' (Rome's Venice): both keep it until the city
 *  state is founded, which takes it.
 */
const registerCityStates = (game) => {
    (0, registerCityStates_1.registerCityStates)(game);
    const registry = game.extension(CityState_1.cityStateCivilizations), lacking = roster_1.cityStates.filter(([CivilizationType]) => !registry.includes(CivilizationType) &&
        !game.civilizations.includes(CivilizationType)), leaders = lacking.flatMap(([, leaders]) => leaders);
    registry.register(...lacking.map(([CivilizationType]) => CivilizationType));
    game.leaders.register(...leaders);
    lacking.forEach(([CivilizationType, , attributes, [capital]]) => {
        Object.entries(attributes).forEach(([name, value]) => game.attributes.register(new Attribute_1.default(CivilizationType, name, value)));
        game.cityNames.register(new CityName_1.default(capital, CivilizationType, true));
    });
    cityStateAttitudes_1.default
        .filter(([LeaderType]) => leaders.includes(LeaderType))
        .forEach(([LeaderType, ...traits]) => traits.forEach((TraitType) => game.traits.register(new TraitType(LeaderType))));
    return lacking.map(([CivilizationType]) => CivilizationType);
};
exports.registerCityStates = registerCityStates;
exports.default = exports.registerCityStates;
//# sourceMappingURL=registerCityStates.js.map