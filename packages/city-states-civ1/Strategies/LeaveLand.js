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
const isUnitAction_1 = __importDefault(require("@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction"));
const followPath_1 = require("@civ-clone/base-strategy-ai/lib/Unit/followPath");
const reachable_1 = require("@civ-clone/base-strategy-ai/lib/Unit/reachable");
// How far out of its way a unit looks for a way off: further than any city's land goes.
const TILES_TRIED = 200;
/**
 * A computer player's military units leave a city state's land where being there costs influence: they were there before
 *  the two met, or while they were at war or friends. Their routes and steps go round it (`registerLand`), so they don't
 *  come back.
 */
class LeaveLand extends AIStrategy_1.default {
    constructor(game) {
        super((0, Dependencies_1.dependenciesFor)(game), knowledge_1.default);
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
    // Answers whether it went anywhere: one that can't is left to the other strategies.
    leave(player, unit) {
        let left = false;
        for (let steps = 0; steps < TILES_TRIED &&
            unit.active() &&
            unit.moves().value() >= 0.1 &&
            this.isUnwelcome(unit); steps++) {
            const step = this.nextStep(unit), from = unit.tile();
            if (step === null) {
                break;
            }
            // Wherever it was going, it was by way of here.
            this.memoryFor(player).unitPathData.delete(unit);
            unit.action(step);
            if (unit.tile() === from) {
                break;
            }
            left = true;
        }
        return left;
    }
    // The first step of the shortest way off, by tiles no one else has a unit or a city on.
    nextStep(unit) {
        const canCross = (0, reachable_1.terrainFor)(unit), player = unit.player(), isOpen = (tile) => canCross(tile) &&
            [
                this._game.cities.getByTile(tile),
                ...this._game.units.getByTile(tile),
            ].every((there) => !there || there.player() === player), start = unit.tile(), seen = new Set([start]), queue = [];
        start
            .getNeighbours()
            .filter(isOpen)
            .forEach((tile) => {
            const [first] = (0, followPath_1.peacefulMoves)(unit.actions(tile)).filter((action) => !(0, moveUnit_1.breaksTreaty)(action));
            if (first !== undefined) {
                seen.add(tile);
                queue.push({ tile, first });
            }
        });
        for (let i = 0; i < queue.length && i < TILES_TRIED; i++) {
            const { tile, first } = queue[i];
            if ((0, registerLand_1.landKeptOff)(this._game, player, tile) === null) {
                return first;
            }
            tile
                .getNeighbours()
                .filter((next) => !seen.has(next) && isOpen(next))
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