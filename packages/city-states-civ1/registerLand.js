"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerLand = exports.isLandOf = void 0;
const standing_1 = require("@civ-clone/base-city-state-influence/standing");
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const MayEnterLand_1 = __importDefault(require("@civ-clone/base-diplomacy/Rules/MayEnterLand"));
const Moved_1 = __importDefault(require("@civ-clone/core-unit/Rules/Moved"));
const OnLand_1 = __importDefault(require("@civ-clone/base-city-state-influence/Rules/OnLand"));
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const cityStateOf_1 = require("@civ-clone/base-city-state/cityStateOf");
const isArmed = (unit) => unit.attack().value() > 0;
// The tiles `cityState` could count as its land: what its cities hold, where the game has borders, or else could work.
const claimedBy = (game, cityState) => game.cities
    .getByPlayer(cityState)
    .flatMap((city) => { var _a; return (_a = (0, TileOwner_1.heldBy)(city)) !== null && _a !== void 0 ? _a : city.tiles().entries(); });
/**
 * Whether `cityState` counts `player` as being on its land at `tile`: inside its borders, where the game has them, or else
 *  on dry land its city could work, but not what another player's city is on or is working, nor what one of the player's
 *  own could work. Not only those it's working, as Civilization's
 *  treaties have it: a city stops working a tile as soon as another player's unit is there.
 */
const isLandOf = (game, player, cityState, tile) => {
    var _a;
    return claimedBy(game, cityState).includes(tile) &&
        ((0, TileOwner_1.holderOf)(tile) === cityState ||
            (tile.isLand() &&
                [
                    game.cities.getByTile(tile),
                    (_a = game.workedTiles.getByTile(tile)) === null || _a === void 0 ? void 0 : _a.city(),
                ].every((city) => !city || city.player() === cityState) &&
                !game.cities
                    .getByPlayer(player)
                    .some((city) => city.tiles().includes(tile))));
};
exports.isLandOf = isLandOf;
/**
 * A city state's land. A move onto the land of anyone you have a treaty with breaks it, by Civilization's rules, but:
 *
 * - a unit that can't attack, and carries none that can, moves onto a city state's without a word. Soldiers
 *   break the peace where the treaty covers the tile (one it works and has improved, or any inside its borders), as does
 *   pillaging;
 * - each turn a player ends with units there, of any kind, costs them influence, unless they're its friend (`OnLand`),
 *   which they're told as the first of them gets there (`tellOfLand`).
 */
const registerLand = (game) => {
    game.rules.register(new MayEnterLand_1.default('city-states-civ1:unit/may-enter-land/unarmed', new Criterion_1.default((unit, tile, partner) => (0, cityStateOf_1.isCityState)(game, partner)), new Effect_1.default((unit) => !isArmed(unit) &&
        !game.transports
            .getByTransport(unit)
            .some((manifest) => isArmed(manifest.unit())))), new OnLand_1.default('city-states-civ1:player/on-land', new Effect_1.default((player, cityState) => claimedBy(game, cityState).some((tile) => game.units
        .getByTile(tile)
        .some((unit) => unit.player() === player) &&
        (0, exports.isLandOf)(game, player, cityState, tile)))), new Moved_1.default('city-states-civ1:unit/moved/onto-land', new Effect_1.default((unit, action) => {
        const player = unit.player();
        (0, standing_1.standingCityStates)(game)
            .filter((cityState) => cityState !== player &&
            (0, exports.isLandOf)(game, player, cityState, unit.tile()) &&
            // Or they've only just met.
            (!(0, standing_1.knowsOfLand)(player, cityState) ||
                !(0, exports.isLandOf)(game, player, cityState, action.from())))
            .forEach((cityState) => (0, standing_1.tellOfLand)(game, player, cityState));
    })));
};
exports.registerLand = registerLand;
exports.default = exports.registerLand;
//# sourceMappingURL=registerLand.js.map