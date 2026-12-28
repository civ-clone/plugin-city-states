"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LeaveLand = void 0;
const registerLand_1 = require("../registerLand");
const AIStrategy_1 = __importDefault(require("@civ-clone/base-strategy-ai/Strategies/lib/AIStrategy"));
const BeforeTurn_1 = __importDefault(require("@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn"));
const activate_1 = __importDefault(require("@civ-clone/simple-ai-client/lib/Unit/activate"));
const moveUnit_1 = require("@civ-clone/simple-ai-client/lib/Unit/moveUnit");
const knowledge_1 = __importDefault(require("@civ-clone/simple-ai-client/lib/Civ1/knowledge"));
const CityState_1 = require("@civ-clone/base-city-state/CityState");
const Dependencies_1 = require("@civ-clone/base-strategy-ai/lib/Dependencies");
const isHuman_1 = __importDefault(require("@civ-clone/base-difficulty/lib/isHuman"));
const isUnitAction_1 = __importDefault(require("@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction"));
const followPath_1 = require("@civ-clone/base-strategy-ai/lib/Unit/followPath");
const reachable_1 = require("@civ-clone/base-strategy-ai/lib/Unit/reachable");
// How far out of its way a unit looks for a way off: further than any city's land goes.
const TILES_TRIED = 200;
// How many turns a unit remembers the steps it couldn't take, after the last of them: what stood in its way may have moved since.
const REMEMBERED_FOR = 10;
const stepBetween = (from, to) => [from.x(), from.y(), to.x(), to.y()].join();
/**
 * A computer player's military units leave a city state's land where being there costs influence: they were there before
 *  the two met, or while they were at war or friends. Their routes and steps go round it (`registerLand`), so they don't
 *  come back.
 */
class LeaveLand extends AIStrategy_1.default {
    constructor(game) {
        super((0, Dependencies_1.dependenciesFor)(game), knowledge_1.default);
        // The steps each unit found it couldn't take (a rival's zone of control, or someone's treaty, stops it), so that it
        //  looks for another way rather than walk back and forth to the same one. Only since the game was loaded.
        this._blocked = new WeakMap();
        this._game = game;
    }
    handles(action) {
        return (this._game.extension(CityState_1.cityStates).length > 0 &&
            (action instanceof BeforeTurn_1.default ||
                ((0, isUnitAction_1.default)(action) && this.isUnwelcome(action.value()))));
    }
    attempt(action) {
        if (action instanceof BeforeTurn_1.default) {
            this.wake(action.player());
            return true;
        }
        return (0, isUnitAction_1.default)(action) && this.leave(action.player(), action.value());
    }
    isUnwelcome(unit) {
        var _a;
        return (!unit.destroyed() &&
            // A person's units are theirs to move.
            !(0, isHuman_1.default)(unit.player(), this._game.clients) &&
            (0, registerLand_1.isMilitary)(this._game, unit) &&
            // One aboard a ship goes where the ship does.
            ((_a = (0, reachable_1.terrainFor)(unit)) === null || _a === void 0 ? void 0 : _a(unit.tile())) === true &&
            (0, registerLand_1.landKeptOff)(this._game, unit.player(), unit.tile()) !== null);
    }
    // One fortified or asleep there would never be asked again. One with no way off is left as it is.
    wake(player) {
        this._game.units
            .getByPlayer(player)
            .filter((unit) => !unit.active() &&
            this.isUnwelcome(unit) &&
            this.nextStep(unit) !== null)
            .forEach((unit) => (0, activate_1.default)(unit));
    }
    // Answers whether it got off, or has made what moves it could: one that can't is left to the other strategies.
    leave(player, unit) {
        const canGoOn = () => unit.active() && unit.moves().value() >= 0.1 && this.isUnwelcome(unit);
        // Each step back is for a step it now knows it can't take, so it ends, even along a railroad where steps are free.
        for (let steps = 0; steps < TILES_TRIED && canGoOn(); steps++) {
            const step = this.nextStep(unit), from = unit.tile();
            if (step === null) {
                break;
            }
            // Wherever it was going, it was by way of here.
            this.memoryFor(player).unitPathData.delete(unit);
            unit.action(step);
            if (unit.destroyed() || unit.tile() === from) {
                break;
            }
        }
        return !canGoOn();
    }
    blockedFor(unit) {
        const known = this._blocked.get(unit);
        return known !== undefined &&
            this._game.turn.value() - known.since < REMEMBERED_FOR
            ? known.steps
            : new Set();
    }
    // The first step of the shortest way off, by tiles no one else has a unit or a city on and steps not known to be blocked.
    //  A ship only takes one it can get back to the coast after.
    nextStep(unit) {
        const canCross = (0, reachable_1.terrainFor)(unit), player = unit.player(), isOpen = (tile) => canCross(tile) &&
            [
                this._game.cities.getByTile(tile),
                ...this._game.units.getByTile(tile),
            ].every((there) => !there || there.player() === player), blocked = this.blockedFor(unit), start = unit.tile(), seen = new Set([start]), queue = [];
        start
            .getNeighbours()
            .filter(isOpen)
            .forEach((tile) => {
            const [first] = (0, followPath_1.peacefulMoves)(unit.actions(tile)).filter((action) => !(0, moveUnit_1.breaksTreaty)(action));
            // With no moves it's offered none, which says nothing of the way.
            if (unit.moves().value() < 0.1) {
                return;
            }
            const step = stepBetween(start, tile);
            if (first !== undefined &&
                this.knowledge().canReturnAfter(this.dependencies(), player, unit, first)) {
                blocked.delete(step);
                seen.add(tile);
                queue.push({ tile, first });
            }
            else if (!blocked.has(step)) {
                blocked.add(step);
                this._blocked.set(unit, {
                    since: this._game.turn.value(),
                    steps: blocked,
                });
            }
        });
        for (let i = 0; i < queue.length && i < TILES_TRIED; i++) {
            const { tile, first } = queue[i];
            if ((0, registerLand_1.landKeptOff)(this._game, player, tile) === null) {
                return first;
            }
            tile
                .getNeighbours()
                .filter((next) => !seen.has(next) &&
                isOpen(next) &&
                !blocked.has(stepBetween(tile, next)))
                .forEach((next) => {
                seen.add(next);
                queue.push({ tile: next, first });
            });
        }
        return null;
    }
}
exports.LeaveLand = LeaveLand;
exports.default = LeaveLand;
//# sourceMappingURL=LeaveLand.js.map