"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerLeaveLand = void 0;
const BeforeTurn_1 = __importDefault(require("@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const LeaveLand_1 = __importDefault(require("./Strategies/LeaveLand"));
const Priority_1 = __importDefault(require("@civ-clone/core-strategy/Rules/Priority"));
const Priority_2 = __importDefault(require("@civ-clone/core-rule/Priority"));
const registerStayHome_1 = require("./registerStayHome");
/**
 * Computer players' military units leave a city state's land in `game` where being there costs them (`LeaveLand`). The
 *  rule's id starts with `prefix`, the glue package's. `priority` is as in `registerStayHome`.
 */
const registerLeaveLand = (game, prefix, priority = registerStayHome_1.STAY_HOME_PRIORITY) => {
    const leaveLand = new LeaveLand_1.default(game);
    game.rules.register(new Priority_1.default(`${prefix}:strategy/priority/leave-land`, new Criterion_1.default(
    // As with `StayHome`: ahead of the rule set's own, but for the survey as a turn starts.
    (action, strategy) => strategy === leaveLand && !(action instanceof BeforeTurn_1.default)), new Effect_1.default(() => new Priority_2.default(priority))));
    game.strategies.register(leaveLand);
};
exports.registerLeaveLand = registerLeaveLand;
exports.default = exports.registerLeaveLand;
//# sourceMappingURL=registerLeaveLand.js.map