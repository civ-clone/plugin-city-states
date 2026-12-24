"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerGiftPrice = void 0;
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const GiftPrice_1 = __importDefault(require("@civ-clone/base-city-state-influence/Rules/GiftPrice"));
const computerRatio_1 = __importDefault(require("@civ-clone/civ1-difficulty/lib/computerRatio"));
/**
 * Computer players pay for gifts in `game` as they do for what their cities build: 160% on Chieftain down to 80% on
 *  Emperor, and less on Prince and above from AD while a human leads. A human pays what's listed at every level.
 */
const registerGiftPrice = (game) => {
    const { ratio } = (0, computerRatio_1.default)({
        clientRegistry: game.clients,
        gameDifficultyRegistry: game.difficulty,
        playerRegistry: game.players,
        ruleRegistry: game.rules,
        turn: game.turn,
        year: game.year,
    });
    game.rules.register(new GiftPrice_1.default('city-states-civ1:gift-price/difficulty', new Effect_1.default((_, player) => ratio(player) / 10)));
};
exports.registerGiftPrice = registerGiftPrice;
exports.default = exports.registerGiftPrice;
//# sourceMappingURL=registerGiftPrice.js.map