"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SendGifts = void 0;
const numbers_1 = require("../numbers");
const standing_1 = require("@civ-clone/base-city-state-influence/standing");
const BeforeTurn_1 = __importDefault(require("@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn"));
const CityStateTypeWorth_1 = __importDefault(require("../Rules/CityStateTypeWorth"));
const Strategy_1 = __importDefault(require("@civ-clone/core-strategy/Strategy"));
const CityState_1 = require("@civ-clone/base-city-state/CityState");
const types_1 = require("@civ-clone/base-city-state-influence/types");
/**
 * A computer player with gold to spare sends a gift now and then, before its turn: to the city state it wants most
 *  (`CityStateTypeWorth`), of those a gift can make its ally or its friend, or keep so. It sends the smallest that does,
 *  or else the largest it can where one more like it would, and saves up where neither does. It doesn't send one soon after
 *  another, which would be worth less, nor try for an ally's place that's out of reach. The game's random numbers are
 *  drawn only when there's a gift to send.
 */
class SendGifts extends Strategy_1.default {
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
        var _a, _b;
        const game = this._game, player = action.player(), gold = (_b = (_a = (0, standing_1.goldTreasury)(game, player)) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : 0, [best] = (0, standing_1.standingCityStates)(game)
            .map((cityState) => this.wanted(player, cityState, gold))
            .filter((wanted) => wanted !== null)
            .sort((a, b) => b.worth - a.worth);
        return (best !== undefined &&
            game.rng() < numbers_1.AI_GIFT_CHANCE &&
            (0, standing_1.giveGift)(game, player, best.cityState, best.gift.gold));
    }
    wanted(player, cityState, gold) {
        const game = this._game, Type = (0, types_1.typeOf)(game, cityState);
        if (Type === null || !(0, standing_1.haveMet)(game, player, cityState)) {
            return null;
        }
        const worth = game.rules
            .process(CityStateTypeWorth_1.default, Type, player)
            .reduce((total, value) => total + value, 0), gifts = (0, standing_1.giftsFor)(game, player, cityState), affordable = gifts.filter((gift) => gift.gold + numbers_1.AI_GIFT_RESERVE <= gold), most = affordable[affordable.length - 1];
        if (worth <= 0 ||
            most === undefined ||
            (0, standing_1.giftsLately)(game, player, cityState) > 0) {
            return null;
        }
        const influence = (0, standing_1.influenceOf)(game, player, cityState), friendAt = (0, standing_1.influenceNumber)(game, 'friend', player, cityState), allyAt = (0, standing_1.influenceNumber)(game, 'ally', player, cityState), ally = (0, standing_1.allyOf)(game, cityState), limit = Math.min(numbers_1.AI_GIFT_MOST, (0, standing_1.mostInfluence)(game, player, cityState)), 
        // To be its ally, they need more than the one it has.
        needed = ally === null || ally === player
            ? allyAt
            : Math.max(allyAt, (0, standing_1.influenceOf)(game, ally, cityState) + 1), 
        // The best standing it could have first, each until it's safely above what that needs.
        targets = [
            ...(needed <= limit ? [needed] : []),
            ...(ally === player ? [] : [friendAt]),
        ]
            .map((target) => ({
            target,
            safe: Math.min(target + numbers_1.AI_GIFT_MARGIN, limit),
        }))
            .filter(({ safe }) => influence < safe), 
        // What's left of a gift by the time another is worth as much.
        faded = (0, standing_1.influenceNumber)(game, 'drift', player, cityState) *
            (0, standing_1.influenceNumber)(game, 'gift-window', player, cityState), [gift] = targets.flatMap(({ target, safe }) => {
            var _a;
            return (_a = affordable.find(({ worth }) => influence + worth >= safe)) !== null && _a !== void 0 ? _a : (influence + most.worth * 2 - faded >= target ? most : []);
        });
        return gift === undefined ? null : { cityState, gift, worth };
    }
}
exports.SendGifts = SendGifts;
exports.default = SendGifts;
//# sourceMappingURL=SendGifts.js.map