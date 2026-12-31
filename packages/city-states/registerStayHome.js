"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerStayHome = exports.STAY_HOME_PRIORITY = void 0;
const BeforeTurn_1 = __importDefault(require("@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Priority_1 = __importDefault(require("@civ-clone/core-strategy/Rules/Priority"));
const Priority_2 = __importDefault(require("@civ-clone/core-rule/Priority"));
const StayHome_1 = __importDefault(require("./Strategies/StayHome"));
/**
 * Ahead of the rule set's own strategies, which have no priority, and after those of an add-on that gives its own one, so
 *  that a city state still does what the add-on has a city or a unit of its own do.
 */
exports.STAY_HOME_PRIORITY = 1000;
/**
 * City states' computer players keep to their city in `game` (`StayHome`). The rule's id starts with `prefix`, the glue
 *  package's. `priority` is for a rule set whose own strategies have some, to come ahead of them.
 */
const registerStayHome = (game, prefix, priority = exports.STAY_HOME_PRIORITY) => {
    const stayHome = new StayHome_1.default(game);
    game.rules.register(new Priority_1.default(`${prefix}:strategy/priority/stay-home`, new Criterion_1.default(
    // Not as a turn starts: the survey of the world, which has none, comes first.
    (action, strategy) => strategy === stayHome && !(action instanceof BeforeTurn_1.default)), new Effect_1.default(() => new Priority_2.default(priority))));
    game.strategies.register(stayHome);
};
exports.registerStayHome = registerStayHome;
exports.default = exports.registerStayHome;
//# sourceMappingURL=registerStayHome.js.map