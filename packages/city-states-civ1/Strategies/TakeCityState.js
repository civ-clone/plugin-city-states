"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TakeCityState = exports.AI_WAR_CHANCE = void 0;
const standing_1 = require("@civ-clone/base-city-state-influence/standing");
const standing_2 = require("@civ-clone/civ1-diplomacy/lib/standing");
const BeforeTurn_1 = __importDefault(require("@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn"));
const Strategy_1 = __importDefault(require("@civ-clone/core-strategy/Strategy"));
const CityState_1 = require("@civ-clone/base-city-state/CityState");
const declareWar_1 = require("@civ-clone/civ1-diplomacy/lib/declareWar");
const registerRules_1 = require("@civ-clone/civ1-diplomacy/registerRules");
const wouldGoToWar_1 = require("@civ-clone/civ1-diplomacy/lib/wouldGoToWar");
/** How likely an aggressive leader is to go to war with a city state it could take, each turn. */
exports.AI_WAR_CHANCE = 0.05;
/**
 * City states hold no talks, in which Civilization's computer players decide on war and peace, so they decide here,
 *  before their turns.
 *
 * An aggressive leader goes to war now and then with a city state on land it has a city on, when Civilization's own test
 *  says it would win (`wouldGoToWar`): not one it's on good terms with, nor one whose ally it's at peace with, nor under a
 *  Senate. Any other takes the peace a city state offers once they've stopped fighting; so does an aggressive one that
 *  wouldn't go to war with it now.
 */
class TakeCityState extends Strategy_1.default {
    constructor(game) {
        super(game.rules);
        this._game = game;
    }
    handles(action) {
        return (action instanceof BeforeTurn_1.default &&
            this._game.extension(CityState_1.cityStates).length > 0 &&
            (0, standing_1.seeksInfluence)(this._game, action.player()));
    }
    attempt(action) {
        const game = this._game, player = action.player(), met = (0, standing_1.standingCityStates)(game).filter((cityState) => (0, standing_1.haveMet)(game, player, cityState)), atWar = met.filter((cityState) => (0, standing_1.turnsToPeace)(game, player, cityState) === 0);
        atWar
            .filter((cityState) => !this.wouldTake(player, cityState))
            .forEach((cityState) => (0, standing_1.makePeace)(game, player, cityState));
        const target = met.find((cityState) => (0, standing_1.atPeaceWith)(game, player, cityState) &&
            this.mayTake(player, cityState) &&
            game.rng() < exports.AI_WAR_CHANCE &&
            this.wouldTake(player, cityState));
        if (target !== undefined) {
            (0, declareWar_1.declareWar)((0, registerRules_1.dependenciesOf)(game), player, target);
        }
        return target !== undefined || atWar.length > 0;
    }
    // What is quick to ask, and must hold for it to go to war with `cityState` at all.
    mayTake(player, cityState) {
        const game = this._game, dependencies = (0, registerRules_1.dependenciesOf)(game), ally = (0, standing_1.allyOf)(game, cityState);
        return ((0, standing_2.mood)(dependencies, player) > 0 &&
            !(0, standing_2.republican)(dependencies, player) &&
            // `wouldGoToWar` has it fight where it has no units at all.
            (0, standing_2.power)(dependencies, player) > (0, standing_2.power)(dependencies, cityState) * 2 &&
            (0, standing_1.standingWith)(game, player, cityState) === 'none' &&
            (ally === null || !(0, standing_2.atPeace)(dependencies, player, ally)) &&
            this.sharesLand(player, cityState));
    }
    wouldTake(player, cityState) {
        return (this.mayTake(player, cityState) &&
            (0, wouldGoToWar_1.wouldGoToWar)((0, registerRules_1.dependenciesOf)(this._game), player, cityState));
    }
    sharesLand(player, cityState) {
        const { cities, landMasses } = this._game;
        return cities.getByPlayer(cityState).some((city) => {
            const land = landMasses.getByTile(city.tile());
            return (land !== null &&
                cities.getByPlayer(player).some((own) => land.hasTile(own.tile())));
        });
    }
}
exports.TakeCityState = TakeCityState;
exports.default = TakeCityState;
//# sourceMappingURL=TakeCityState.js.map