"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerLand = exports.landKeptOff = exports.isLandOf = exports.isMilitary = void 0;
const standing_1 = require("@civ-clone/base-city-state-influence/standing");
const Air_1 = __importDefault(require("@civ-clone/base-unit-type-air/Air"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Impassable_1 = __importDefault(require("@civ-clone/core-world-path/Rules/Impassable"));
const MayEnterLand_1 = __importDefault(require("@civ-clone/base-diplomacy/Rules/MayEnterLand"));
const Moved_1 = __importDefault(require("@civ-clone/core-unit/Rules/Moved"));
const OnLand_1 = __importDefault(require("@civ-clone/base-city-state-influence/Rules/OnLand"));
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const traits_1 = require("@civ-clone/core-unit/traits");
const isHuman_1 = __importDefault(require("@civ-clone/base-difficulty/lib/isHuman"));
const cityStateOf_1 = require("@civ-clone/base-city-state/cityStateOf");
// Aircraft pass over: no treaty is broken by them, by Civilization's rules, and no one minds them here.
const isArmed = (unit) => !(0, traits_1.isA)(unit, Air_1.default) && unit.attack().value() > 0;
/** Whether `unit` is one a city state minds on its land: it can attack, or carries units that can. Aircraft aren't. */
const isMilitary = (game, unit) => isArmed(unit) ||
    game.transports
        .getByTransport(unit)
        .some((manifest) => isArmed(manifest.unit()));
exports.isMilitary = isMilitary;
// The tiles `cityState` could count as its land: what its cities hold, where the game has borders, or else could work.
const claimedBy = (game, cityState) => game.cities
    .getByPlayer(cityState)
    .flatMap((city) => { var _a; return (_a = (0, TileOwner_1.heldBy)(city)) !== null && _a !== void 0 ? _a : city.tiles().entries(); });
/**
 * Whether `cityState` counts `player` as being on its land at `tile`: inside its borders, where the game has them, or else
 *  on dry land that its city could work and no one else's could. Not only what it's working, as Civilization's treaties
 *  have it: a city stops working a tile as soon as another player's unit is there, and so does anyone else's.
 */
const isLandOf = (game, player, cityState, tile) => player !== cityState &&
    claimedBy(game, cityState).includes(tile) &&
    ((0, TileOwner_1.holderOf)(tile) === cityState ||
        ((0, TileOwner_1.holderOf)(tile) === null &&
            tile.isLand() &&
            !game.cities
                .entries()
                .some((city) => city.player() !== cityState &&
                !city.destroyed() &&
                city.tiles().includes(tile))));
exports.isLandOf = isLandOf;
/** The city state whose land `tile` is, where being there with military units costs `player` influence, or `null`. */
const landKeptOff = (game, player, tile) => {
    var _a;
    return (_a = (0, standing_1.standingCityStates)(game).find((cityState) => (0, exports.isLandOf)(game, player, cityState, tile) &&
        (0, standing_1.landCost)(game, player, cityState) > 0)) !== null && _a !== void 0 ? _a : null;
};
exports.landKeptOff = landKeptOff;
/**
 * A city state's land. A move onto the land of anyone you have a treaty with breaks it, by Civilization's rules and by
 *  Civilization II's, but a city state's is open to all, and only what a player does there (an attack, pillaging) breaks
 *  its peace. The ids of its rules start with `prefix`, the glue package's:
 *
 * - a unit that can't attack comes and goes for nothing, and so do aircraft;
 * - each turn a player ends with military units there (`isMilitary`), costs them influence, unless they're its
 *   friend (`OnLand`), which they're told as the first of them gets there (`tellOfLand`);
 * - computer players' military units go round it where that would cost them, as they do any treaty partner's, and leave
 *   it if they're there (`LeaveLand`).
 */
const registerLand = (game, prefix) => {
    game.rules.register(new MayEnterLand_1.default(`${prefix}:unit/may-enter-land/city-state`, new Criterion_1.default((unit, tile, partner) => (0, cityStateOf_1.isCityState)(game, partner)), new Effect_1.default(() => true)), new Impassable_1.default(`${prefix}:unit/impassable/costly-land`, 
    // A route asks of every step, and working out a unit's attack is the dearest, so it's asked last.
    new Criterion_1.default((unit) => !(0, isHuman_1.default)(unit.player(), game.clients)), new Criterion_1.default((unit, to, from = unit.tile()) => {
        const cityState = (0, exports.landKeptOff)(game, unit.player(), to);
        return (cityState !== null &&
            // Already on its land, they find their way out. A path finder asks with `from` as `to` for a step from a tile
            //  the player doesn't know.
            (from === to || !(0, exports.isLandOf)(game, unit.player(), cityState, from)));
    }), new Criterion_1.default((unit) => (0, exports.isMilitary)(game, unit)), new Effect_1.default(() => true)), new OnLand_1.default(`${prefix}:player/on-land`, new Effect_1.default((player, cityState) => claimedBy(game, cityState).some((tile) => game.units
        .getByTile(tile)
        .some((unit) => unit.player() === player && isArmed(unit)) && (0, exports.isLandOf)(game, player, cityState, tile)))), new Moved_1.default(`${prefix}:unit/moved/onto-land`, new Effect_1.default((unit, action) => {
        const player = unit.player();
        (0, standing_1.standingCityStates)(game)
            .filter((cityState) => cityState !== player &&
            (0, exports.isLandOf)(game, player, cityState, unit.tile()) &&
            // Or they've only just met.
            (!(0, standing_1.knowsOfLand)(player, cityState) ||
                !(0, exports.isLandOf)(game, player, cityState, action.from())) &&
            (0, exports.isMilitary)(game, unit))
            .forEach((cityState) => (0, standing_1.tellOfLand)(game, player, cityState));
    })));
};
exports.registerLand = registerLand;
exports.default = exports.registerLand;
//# sourceMappingURL=registerLand.js.map