"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = exports.religionsOf = void 0;
const numbers_1 = require("./numbers");
const InfluenceNumber_1 = __importDefault(require("@civ-clone/base-city-state-influence/Rules/InfluenceNumber"));
const standing_1 = require("@civ-clone/base-city-state-influence/standing");
const CityStateType_1 = require("@civ-clone/base-city-state-influence/CityStateType");
const CityStateTypeWorth_1 = __importDefault(require("@civ-clone/city-states/Rules/CityStateTypeWorth"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Faith_1 = __importDefault(require("@civ-clone/base-yield-faith/Faith"));
const CityStateTypes_1 = require("./CityStateTypes");
const Beliefs_1 = require("./Beliefs");
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const BeliefRegistry_1 = require("@civ-clone/core-religion/BeliefRegistry");
const state_1 = require("@civ-clone/religion/lib/state");
const bonuses_1 = require("@civ-clone/base-city-state-influence/bonuses");
/** What `game`'s religions are, as Religion's state of the game has them: none, until Religion's rules are in it. */
const religionsOf = (game) => ({
    founded: (player) => { var _a, _b; return ((_b = (_a = (0, state_1.stateOf)(game)) === null || _a === void 0 ? void 0 : _a.religionOf(player)) !== null && _b !== void 0 ? _b : null) !== null; },
    sharesAltars: (player, cityState) => {
        const state = (0, state_1.stateOf)(game);
        if (state === null || !state.holdsFor(player, Beliefs_1.SharedAltarsBelief)) {
            return false;
        }
        const religion = state.religionOf(player);
        return state
            .cities(cityState)
            .some((city) => state.majority(city) === religion);
    },
});
exports.religionsOf = religionsOf;
/**
 * City states and Religion together in `game`:
 *  - a Faith type of city state, which gives its friends and its ally faith in their capital, as Science gives research;
 *  - the Shared Altars founder belief: the founder's influence with each city state following the religion fades half as
 *    fast. How fast it comes back from below 0 is as ever.
 * The belief is offered after Religion's own. A computer player wants it more the more city states it has met.
 */
const register = (game, religions = (0, exports.religionsOf)(game)) => {
    var _a;
    game.classes.register(CityStateTypes_1.FaithCityState, Beliefs_1.SharedAltarsBelief);
    game.extension(CityStateType_1.cityStateTypes).register(CityStateTypes_1.FaithCityState);
    game.extension(BeliefRegistry_1.religionBeliefs).register(Beliefs_1.SharedAltarsBelief);
    (_a = (0, state_1.stateOf)(game)) === null || _a === void 0 ? void 0 : _a.weigh(Beliefs_1.SharedAltarsBelief, (player) => Math.min(numbers_1.SHARED_ALTARS_WEIGHT_MOST, numbers_1.SHARED_ALTARS_WEIGHT *
        (0, standing_1.standingCityStates)(game).filter((cityState) => (0, standing_1.haveMet)(game, player, cityState)).length));
    game.rules.register(...(0, bonuses_1.yieldBonus)(game, CityStateTypes_1.FaithCityState, Faith_1.default, {
        ...numbers_1.FAITH_GIVEN,
        cities: { kind: 'capital' },
    }), new CityStateTypeWorth_1.default('city-states-religion:type-worth/faith', new Criterion_1.default((Type) => Type === CityStateTypes_1.FaithCityState), new Effect_1.default((_, player) => 1 + (religions.founded(player) ? numbers_1.FOUNDER_WORTH : 0))), new InfluenceNumber_1.default('city-states-religion:influence/shared-altars', new Criterion_1.default((asked) => asked === 'drift'), new Criterion_1.default((_, player, cityState) => religions.sharesAltars(player, cityState)), new Effect_1.default(() => -numbers_1.SHARED_ALTARS_DRIFT)));
};
exports.register = register;
// The plugin loader imports this for its side effects, once both add-ons are in the game.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map