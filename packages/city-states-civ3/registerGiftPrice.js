"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerGiftPrice = void 0;
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const GiftPrice_1 = __importDefault(require("@civ-clone/base-city-state-influence/Rules/GiftPrice"));
const level_1 = require("@civ-clone/civ3/difficulty/level");
const isHuman_1 = __importDefault(require("@civ-clone/civ3/difficulty/isHuman"));
/**
 * Computer players pay for gifts in `game` as they do for what their cities build (Civilization III's cost factor, of a
 *  person's 10): twice what's listed on Chieftain, what's listed on Regent, and less at each level above it. A person pays
 *  what's listed at every level.
 */
const registerGiftPrice = (game) => {
    game.rules.register(new GiftPrice_1.default('city-states-civ3:gift-price/difficulty', new Effect_1.default((_, player) => (0, level_1.costFactor)(game.difficulty, (0, isHuman_1.default)(player, game.clients)) / 10)));
};
exports.registerGiftPrice = registerGiftPrice;
exports.default = exports.registerGiftPrice;
//# sourceMappingURL=registerGiftPrice.js.map