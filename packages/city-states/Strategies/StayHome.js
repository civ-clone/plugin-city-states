"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StayHome = exports.cityStatePolicy = exports.cityStateKnowledge = void 0;
const atHome_1 = require("../lib/atHome");
const defence_1 = require("@civ-clone/simple-ai-client/lib/City/defence");
const AIStrategy_1 = __importDefault(require("@civ-clone/base-strategy-ai/Strategies/lib/AIStrategy"));
const BeforeTurn_1 = __importDefault(require("@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn"));
const CityBuild_1 = __importDefault(require("@civ-clone/core-city-build/CityBuild"));
const FoundsCities_1 = __importDefault(require("@civ-clone/base-unit-trait-founds-cities/FoundsCities"));
const TerrainWork_1 = __importDefault(require("@civ-clone/base-strategy-terrain-work/Strategies/Unit/TerrainWork"));
const Terraforms_1 = __importDefault(require("@civ-clone/base-unit-trait-terraforms/Terraforms"));
const Unit_1 = __importDefault(require("@civ-clone/core-unit/Unit"));
const activate_1 = __importDefault(require("@civ-clone/simple-ai-client/lib/Unit/activate"));
const buildItemInCity_1 = __importStar(require("@civ-clone/simple-ai-client/lib/Civ1/buildItemInCity"));
const knowledge_1 = __importDefault(require("@civ-clone/simple-ai-client/lib/Civ1/knowledge"));
const standDown_1 = __importDefault(require("@civ-clone/simple-ai-client/lib/Civ1/standDown"));
const terrain_1 = require("@civ-clone/simple-ai-client/lib/Civ1/terrain");
const Dependencies_1 = require("@civ-clone/base-strategy-ai/lib/Dependencies");
const garrison_1 = __importDefault(require("@civ-clone/simple-ai-client/lib/Unit/garrison"));
const traits_1 = require("@civ-clone/core-unit/traits");
const idleWorker_1 = __importDefault(require("@civ-clone/simple-ai-client/lib/Unit/idleWorker"));
const cityStateOf_1 = require("@civ-clone/base-city-state/cityStateOf");
const isUnitAction_1 = __importDefault(require("@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction"));
const actionLookup_1 = require("@civ-clone/base-strategy-ai/lib/actionLookup");
const buildTime_1 = require("@civ-clone/simple-ai-client/lib/City/buildTime");
const standDown_2 = __importDefault(require("@civ-clone/simple-ai-client/lib/Unit/standDown"));
const strength_1 = __importDefault(require("@civ-clone/core-unit/strength"));
const moveUnit_1 = require("@civ-clone/simple-ai-client/lib/Unit/moveUnit");
const unitTurnContextFor_1 = __importDefault(require("@civ-clone/base-strategy-ai/Strategies/lib/unitTurnContextFor"));
// With no shields to spare, a city would lose another unit as soon as it was built, or one it has.
const couldKeepAnother = (city) => (0, buildTime_1.netShields)(city) >= 1;
/** Civilization's judgement, but for how well it guards its city. */
exports.cityStateKnowledge = {
    ...knowledge_1.default,
    defendersWanted: (dependencies, city) => Math.max((0, defence_1.defendersIn)(dependencies, city).length !== 1 || couldKeepAnother(city)
        ? atHome_1.DEFENDERS
        : 1, knowledge_1.default.defendersWanted(dependencies, city)),
    // One away is called in even so.
    defendersKept: (dependencies, city) => Math.max(atHome_1.DEFENDERS, knowledge_1.default.defendersKept(dependencies, city)),
};
/** What a city state's city builds: it sends no one exploring, and one Settlers is enough to work its land. */
exports.cityStatePolicy = {
    ...buildItemInCity_1.defaultProductionPolicy,
    explorers: 0,
    explorersPerCity: 0,
    maxExplorers: 0,
    settlers: 1,
    settlersPerCity: 0,
    // No army for its own sake: more units than its guard only wait in the city.
    needs: { ...buildItemInCity_1.defaultProductionPolicy.needs, army: 0 },
};
/**
 * A city state's computer player keeps to its city. Once that's founded, its units guard it, attack only an enemy next
 *  to them that they're much stronger than, and come home if they're away; its Settlers work the land around it; and it builds
 *  for itself, never to explore, to settle, to go to war elsewhere or for the space race.
 *
 * It takes these choices from the rule set's own strategies, and leaves it the rest: research, government, taxes and
 *  keeping order.
 */
class StayHome extends AIStrategy_1.default {
    constructor(game) {
        const dependencies = (0, Dependencies_1.dependenciesFor)(game);
        super(dependencies, exports.cityStateKnowledge);
        // The Wonder each city is building only for want of an improvement: only since the game was loaded.
        this._filling = new WeakMap();
        // The size of the city each worker was built in, before the worker took a citizen. Only since the game was loaded.
        this._builtAt = new WeakMap();
        // That size, for each city that lost a worker it couldn't support: it would only lose another, and perhaps a soldier
        //  with it, until it has grown. Only since the game was loaded.
        this._overreached = new WeakMap();
        // The tiles each unit away from home has been on, and when it last came to a new one: only since the game was loaded.
        this._away = new WeakMap();
        this._game = game;
        this._terrainWork = new TerrainWork_1.default(dependencies, exports.cityStateKnowledge, terrain_1.civ1TerrainPolicy, moveUnit_1.travelToPathEnd);
        game.engine.on('city:building-complete', (cityBuild, built) => {
            const city = cityBuild.city();
            if (built instanceof Unit_1.default &&
                (0, cityStateOf_1.isCityState)(game, city.player()) &&
                built.hasTrait(Terraforms_1.default)) {
                this._builtAt.set(built, this.sizeOf(city));
            }
        });
        // The city may have grown again since it built the worker. One from before the game was loaded took a citizen.
        game.engine.on('unit:unsupported', (city, unit) => {
            var _a;
            if ((0, cityStateOf_1.isCityState)(game, city.player()) && unit.hasTrait(Terraforms_1.default)) {
                this._overreached.set(city, (_a = this._builtAt.get(unit)) !== null && _a !== void 0 ? _a : this.sizeOf(city) + 1);
            }
        });
    }
    /** Whether a city has grown since it built a worker it couldn't support, if it has. */
    canFound(city) {
        var _a;
        return this.sizeOf(city) > ((_a = this._overreached.get(city)) !== null && _a !== void 0 ? _a : 0);
    }
    handles(action) {
        return ((action instanceof BeforeTurn_1.default ||
            (0, isUnitAction_1.default)(action) ||
            action.value() instanceof CityBuild_1.default) &&
            (0, cityStateOf_1.isCityState)(this._game, action.player()) &&
            this._game.cities.getByPlayer(action.player()).length > 0);
    }
    async attempt(action) {
        if (action instanceof BeforeTurn_1.default) {
            this.forgetAbroad(action.player());
            this.callHome(action.player());
            this.reconsider(action.player());
            return true;
        }
        if ((0, isUnitAction_1.default)(action)) {
            await this.unitTurn(action);
            return true;
        }
        this.build(action.player(), action.value());
        return true;
    }
    sizeOf(city) {
        var _a, _b;
        return (_b = (_a = this._game.cityGrowth.getByCity(city)) === null || _a === void 0 ? void 0 : _a.size()) !== null && _b !== void 0 ? _b : 0;
    }
    isWorker(item) {
        return (Object.prototype.isPrototypeOf.call(Unit_1.default, item) &&
            [FoundsCities_1.default, Terraforms_1.default].some((TraitType) => (0, traits_1.hasTrait)(item, TraitType, this.ruleRegistry())));
    }
    // The rule set's choice, but for what's no use to it (`insteadOf`).
    build(player, cityBuild) {
        var _a;
        const dependencies = this.dependencies(), knowledge = this.knowledge(), city = cityBuild.city();
        (0, buildItemInCity_1.default)(dependencies, player, this.memoryFor(player).targets, city, exports.cityStatePolicy, knowledge);
        const chosen = (_a = cityBuild.building()) === null || _a === void 0 ? void 0 : _a.item(), instead = chosen === undefined
            ? null
            : (0, atHome_1.insteadOf)(chosen, cityBuild.available(), {
                canFound: this.canFound(city),
                defenders: (0, defence_1.defendersIn)(dependencies, city).length,
                isDefender: (item) => Object.prototype.isPrototypeOf.call(Unit_1.default, item) &&
                    (0, defence_1.isDefenderType)(dependencies, item),
                isWorker: (item) => this.isWorker(item),
                shields: (0, buildTime_1.netShields)(city),
                short: (0, defence_1.wantsUnit)(dependencies, knowledge, city),
                undefended: (0, defence_1.wantsDefender)(dependencies, knowledge, city),
            });
        if (instead === null) {
            return;
        }
        cityBuild.build(instead.item());
        if ((0, atHome_1.isWonder)(instead.item())) {
            this._filling.set(city, instead.item());
        }
    }
    // A city is only asked what to build once it has built something, and other add-ons' strategies may choose first: one
    //  that's short of the defenders it keeps builds them now, whatever it was building. One building a part of a
    //  spaceship, or a Wonder only for want of an improvement once it could have one, chooses again too.
    reconsider(player) {
        const dependencies = this.dependencies();
        this._game.cityBuilds
            .entries()
            .filter((cityBuild) => cityBuild.city().player() === player)
            .forEach((cityBuild) => {
            var _a;
            const city = cityBuild.city(), item = (_a = cityBuild.building()) === null || _a === void 0 ? void 0 : _a.item();
            if (city.destroyed() || item === undefined) {
                return;
            }
            const isUnguarded = (0, defence_1.defendersIn)(dependencies, city).length < atHome_1.DEFENDERS &&
                (0, defence_1.wantsDefender)(dependencies, this.knowledge(), city) &&
                !(Object.prototype.isPrototypeOf.call(Unit_1.default, item) &&
                    (0, defence_1.isDefenderType)(dependencies, item)), isFilling = this._filling.get(city) === item &&
                (0, atHome_1.improvementsIn)(cityBuild.available()).length > 0;
            if (isUnguarded || isFilling || (0, atHome_1.isPart)(item)) {
                this.build(player, cityBuild);
            }
        });
    }
    // Its soldiers and workers away from its city, from before it kept to it or driven out, are woken to come home,
    //  whatever they were left doing: one fortified when there was no way back would never be asked again. One that comes
    //  to no tile it hasn't been on for a while is getting nowhere, blocked or walking to and fro, and is disbanded, as near
    //  as the tiles its city works. Others, such as Missionaries and great people, are their own strategies' to move.
    callHome(player) {
        const cities = this._game.cities.getByPlayer(player), turn = this._game.turn.value();
        this._game.units
            .getByPlayer(player)
            .filter((unit) => !unit.destroyed() && ((0, defence_1.isDefender)(unit) || unit.hasTrait(Terraforms_1.default)))
            .forEach((unit) => {
            const tile = unit.tile(), known = this._away.get(unit);
            // A worker is left to its work on the city's tiles.
            if (cities.some((city) => unit.hasTrait(Terraforms_1.default)
                ? city.tiles().includes(tile)
                : city.tile() === tile)) {
                this._away.delete(unit);
                return;
            }
            if (known === undefined) {
                this._away.set(unit, { tiles: new Set([tile]), turn });
            }
            else if (!known.tiles.has(tile)) {
                known.tiles.add(tile);
                known.turn = turn;
            }
            else if (turn - known.turn >= atHome_1.STRANDED_TURNS) {
                const { disband } = (0, actionLookup_1.lookupActions)(unit.actions(tile));
                if (disband) {
                    unit.action(disband);
                    return;
                }
            }
            if (!unit.active()) {
                (0, activate_1.default)(unit);
            }
        });
    }
    // What the survey found beyond its city is nothing to it: with these on the board, its city would build for them.
    forgetAbroad(player) {
        const { targets } = this.memoryFor(player);
        [
            targets.citiesToLiberate,
            targets.enemyCitiesToAttack,
            targets.enemyUnitsToAttack,
            targets.goodSitesForCities,
            targets.landTilesToExplore,
            targets.seaTilesToExplore,
        ].forEach((tiles) => tiles.splice(0));
    }
    async unitTurn(action) {
        const dependencies = this.dependencies(), knowledge = this.knowledge(), player = action.player(), unit = action.value(), memory = this.memoryFor(player);
        if (unit.hasTrait(FoundsCities_1.default) || unit.hasTrait(Terraforms_1.default)) {
            if (!this._terrainWork.handles(action) ||
                !(await this._terrainWork.attempt(action))) {
                await (0, idleWorker_1.default)(dependencies, player, memory, knowledge, unit, (0, unitTurnContextFor_1.default)(dependencies, action).actions);
            }
            return;
        }
        if (this.attackNeighbour(unit)) {
            return;
        }
        const { actions, tile, tileUnits } = (0, unitTurnContextFor_1.default)(dependencies, action);
        if (!(0, garrison_1.default)(dependencies, unit, tile, tileUnits, actions.fortify, knowledge)) {
            await (0, standDown_2.default)(dependencies, player, memory, knowledge, standDown_1.default, unit, actions);
        }
    }
    // Attacks the enemy next to `unit` it's most sure to beat, if it's much stronger than one: never with a defender its
    //  city would miss, nor a city, which it couldn't keep.
    attackNeighbour(unit) {
        const city = this._game.cities.getByTile(unit.tile());
        if (city !== null &&
            (0, defence_1.isDefender)(unit) &&
            (0, defence_1.defendersIn)(this.dependencies(), city).length <= atHome_1.DEFENDERS) {
            return false;
        }
        const [best] = unit
            .tile()
            .getNeighbours()
            .filter((tile) => this._game.cities.getByTile(tile) === null)
            .map((tile) => ({
            attack: (0, actionLookup_1.lookupActions)(unit.actions(tile)).attack,
            odds: this.oddsAgainst(unit, tile),
        }))
            .filter(({ attack, odds }) => attack !== undefined && odds >= atHome_1.SURE)
            .sort((a, b) => b.odds - a.odds);
        if (best === undefined) {
            return false;
        }
        unit.action(best.attack);
        return true;
    }
    // How many times stronger `unit` is than the strongest unit on `tile`, or 0 with none there.
    oddsAgainst(unit, tile) {
        const ratios = this._game.units.getByTile(tile).map((other) => {
            const [attack, defence] = (0, strength_1.default)(unit, other, this._game.rules);
            return attack.value() / Math.max(defence.value(), 0.1);
        });
        return ratios.length === 0 ? 0 : Math.min(...ratios);
    }
}
exports.StayHome = StayHome;
exports.default = StayHome;
//# sourceMappingURL=StayHome.js.map