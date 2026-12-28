"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerGiftPrice = void 0;
const level_1 = require("@civ-clone/civ2-difficulty/level");
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const GiftPrice_1 = __importDefault(require("@civ-clone/base-city-state-influence/Rules/GiftPrice"));
const isHuman_1 = __importDefault(require("@civ-clone/civ2-difficulty/isHuman"));
const lateGame_1 = __importDefault(require("@civ-clone/civ2-difficulty/lib/lateGame"));
/**
 * Computer players pay for gifts in `game` as they do for what their cities build (civ2-difficulty's `build-cost`): 150% on
 *  Chieftain down to 80% on Deity, and up to 20% less from turn 200 while a person leads. A person pays what's listed at
 *  every level.
 */
const registerGiftPrice = (game) => {
    const late = (0, lateGame_1.default)({
        cityImprovementRegistry: game.cityImprovements,
        clientRegistry: game.clients,
        gameDifficultyRegistry: game.difficulty,
        playerRegistry: game.players,
        playerResearchRegistry: game.playerResearch,
        ruleRegistry: game.rules,
        turn: game.turn,
        wonderRegistry: game.wonders,
    });
    game.rules.register(new GiftPrice_1.default('city-states-civ2:gift-price/difficulty', new Effect_1.default((_, player) => (0, isHuman_1.default)(player, game.clients)
        ? 1
        : (0, level_1.shieldRows)((0, level_1.levelOf)(game.difficulty), false, late()) / 10)));
};
exports.registerGiftPrice = registerGiftPrice;
exports.default = exports.registerGiftPrice;
//# sourceMappingURL=registerGiftPrice.js.map