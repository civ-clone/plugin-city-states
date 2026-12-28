"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TakeCityState = exports.AI_WAR_CHANCE = void 0;
const standing_1 = require("@civ-clone/base-city-state-influence/standing");
const BeforeTurn_1 = __importDefault(require("@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn"));
const Strategy_1 = __importDefault(require("@civ-clone/core-strategy/Strategy"));
const CityState_1 = require("@civ-clone/base-city-state/CityState");
/** How likely an aggressive leader is to go to war with a city state it could take, each turn. */
exports.AI_WAR_CHANCE = 0.05;
/**
 * City states hold no talks, in which the rule sets' computer players decide on war and peace, so they decide here,
 *  before their turns, by the rule set's own judgement (`CityStateDiplomacy`).
 *
 * An aggressive leader goes to war now and then with a city state on land it has a city on, when the rule set's own
 *  test says it would win (`wouldWin`): not one it's on good terms with, nor one whose ally it's at peace with, nor under a
 *  Senate. Any other takes the peace a city state offers once they've stopped fighting; so does an aggressive one that
 *  wouldn't go to war with it now.
 */
class TakeCityState extends Strategy_1.default {
    constructor(game, diplomacy) {
        super(game.rules);
        this._diplomacy = diplomacy;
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
            this._diplomacy.goToWar(player, target);
        }
        return target !== undefined || atWar.length > 0;
    }
    // What is quick to ask, and must hold for it to go to war with `cityState` at all.
    mayTake(player, cityState) {
        const game = this._game, diplomacy = this._diplomacy, ally = (0, standing_1.allyOf)(game, cityState);
        return (diplomacy.isAggressive(player) &&
            !diplomacy.isRestrained(player) &&
            // The rule sets' own tests have it fight where it has no units at all.
            diplomacy.strength(player) > diplomacy.strength(cityState) * 2 &&
            (0, standing_1.standingWith)(game, player, cityState) === 'none' &&
            (ally === null || !diplomacy.atPeace(player, ally)) &&
            this.sharesLand(player, cityState));
    }
    wouldTake(player, cityState) {
        return (this.mayTake(player, cityState) &&
            this._diplomacy.wouldWin(player, cityState));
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