"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerRelations = exports.WAR_GOES_ON = void 0;
const standing_1 = require("@civ-clone/base-city-state-influence/standing");
const AtPeace_1 = __importDefault(require("@civ-clone/base-city-state-influence/Rules/AtPeace"));
const Contact_1 = __importDefault(require("@civ-clone/base-diplomacy-interaction-contact/Contact"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Defeated_1 = __importDefault(require("@civ-clone/core-unit/Rules/Defeated"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const EndTreatyTerm_1 = __importDefault(require("@civ-clone/base-deal-term-end-treaty/EndTreatyTerm"));
const Expired_1 = __importDefault(require("@civ-clone/core-diplomacy/Rules/Declaration/Expired"));
const Initiate_1 = __importDefault(require("@civ-clone/core-diplomacy/Negotiation/Initiate"));
const Created_1 = __importDefault(require("@civ-clone/core-diplomacy/Rules/Interaction/Created"));
const MayNegotiate_1 = __importDefault(require("@civ-clone/library-diplomacy/Rules/Player/MayNegotiate"));
const MayOpenTalks_1 = __importDefault(require("@civ-clone/base-diplomacy/Rules/MayOpenTalks"));
const Interaction_1 = __importDefault(require("@civ-clone/core-diplomacy/Rules/Negotiation/Interaction"));
const OpenedTalks_1 = __importDefault(require("@civ-clone/base-diplomacy/OpenedTalks"));
const Peace_1 = __importDefault(require("@civ-clone/base-diplomacy-declaration-peace/Peace"));
const PeaceMade_1 = __importDefault(require("@civ-clone/base-city-state-influence/Rules/PeaceMade"));
const Sighting_1 = __importDefault(require("@civ-clone/base-diplomacy-interaction-contact/Sighting"));
const TakeCityState_1 = __importDefault(require("./Strategies/TakeCityState"));
const warCall_1 = require("@civ-clone/civ1-diplomacy/lib/warCall");
const TermValid_1 = __importDefault(require("@civ-clone/core-deal/Rules/TermValid"));
const Terminate_1 = __importDefault(require("@civ-clone/core-diplomacy/Negotiation/Terminate"));
const TurnStart_1 = __importDefault(require("@civ-clone/core-player/Rules/TurnStart"));
const VisibilityChanged_1 = __importDefault(require("@civ-clone/core-player-world/Rules/Player/VisibilityChanged"));
const standing_2 = require("@civ-clone/civ1-diplomacy/lib/standing");
const CityState_1 = require("@civ-clone/base-city-state/CityState");
const registerRules_1 = require("@civ-clone/civ1-diplomacy/registerRules");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const isBarbarian_1 = __importDefault(require("@civ-clone/base-civilization-barbarian/isBarbarian"));
const isHuman_1 = __importDefault(require("@civ-clone/civ1-difficulty/isHuman"));
const cityStateOf_1 = require("@civ-clone/base-city-state/cityStateOf");
const makeContact_1 = __importDefault(require("@civ-clone/base-diplomacy-interaction-contact/makeContact"));
const declareWar_1 = require("@civ-clone/civ1-diplomacy/lib/declareWar");
/** The id of the rule by which a battle puts off a city state's peace. */
exports.WAR_GOES_ON = 'city-states-civ1:unit/defeated/war-goes-on';
/**
 * War and peace with a city state, by Civilization's rules, under which any two who have met without a treaty are at war:
 *
 * - a player who sees its city, or a tile inside its borders where the game has them (Culture), has met it, however they
 *   came to see it: a map they were shown, say. Civilization itself has the player know of whoever's city they see
 *   (`Sighting`), but meet them only as units do;
 * - it makes peace with everyone it meets, other city states included, and with those it met before this did;
 * - it holds no talks, so it never demands tribute or decides on war in them, a Diplomat's audience included: that ends as
 *   it begins, and the engine's event `city-state:no-talks` says so (the player, the city state). Those a player opens
 *   (Deals) it holds while at peace;
 * - a peace it breaks itself is made again at once. One a player breaks, however they do it (a declaration, a sneak
 *   attack, a city incited, a call to war), is a war they began, until they stop fighting and ask for peace;
 * - no computer player is talked into breaking its peace with one it's a friend of;
 * - computer players, who decide on war and peace in talks, decide on it before their turns instead (`TakeCityState`).
 */
const registerRelations = (game) => {
    const dependencies = (0, registerRules_1.dependenciesOf)(game), between = (one, other) => (0, cityStateOf_1.isCityState)(game, one) || (0, cityStateOf_1.isCityState)(game, other), 
    // A pair's city state and the player who isn't one, or null for a pair of any other kind.
    sidesOf = (one, other) => (0, cityStateOf_1.isCityState)(game, one) === (0, cityStateOf_1.isCityState)(game, other)
        ? null
        : (0, cityStateOf_1.isCityState)(game, one)
            ? { player: other, cityState: one }
            : { player: one, cityState: other }, isAtWar = (one, other) => {
        const sides = sidesOf(one, other);
        return sides !== null && (0, standing_1.atWarWith)(game, sides.player, sides.cityState);
    }, keepPeace = (one, other) => {
        if (between(one, other) &&
            !(0, isBarbarian_1.default)(one) &&
            !(0, isBarbarian_1.default)(other) &&
            !isAtWar(one, other)) {
            (0, declareWar_1.makePeace)(dependencies, one, other);
        }
    }, 
    // Whether `player` knows a tile inside `cityState`'s borders, in a game that has them.
    knowsBorders = (player, cityState) => {
        const playerWorld = game.playerWorlds
            .getBy('player', player)
            .find((candidate) => candidate.player() === player);
        return (playerWorld !== undefined &&
            game.cities
                .getByPlayer(cityState)
                .some((city) => { var _a; return ((_a = (0, TileOwner_1.heldBy)(city)) !== null && _a !== void 0 ? _a : []).some((tile) => playerWorld.includes(tile)); }));
    }, meetSeen = (player, cityState) => {
        if ((0, cityStateOf_1.isCityState)(game, cityState) &&
            (0, standing_1.seeksInfluence)(game, player) &&
            (0, standing_1.stands)(game, cityState)) {
            (0, makeContact_1.default)(game.interactions, player, cityState, game.rules, game.turn);
        }
    };
    game.rules.register(new VisibilityChanged_1.default('city-states-civ1:player/visibility-changed/met-on-sight', new Criterion_1.default(() => game.extension(CityState_1.cityStates).length > 0), new Effect_1.default((tile, player) => {
        var _a, _b;
        const seen = (_b = (_a = game.cities.getByTile(tile)) === null || _a === void 0 ? void 0 : _a.player()) !== null && _b !== void 0 ? _b : (0, TileOwner_1.holderOf)(tile);
        if (seen !== null) {
            meetSeen(player, seen);
        }
    })), 
    // One whose city was founded on a tile they knew, or whose borders have grown over one, and those seen in a game saved
    //  before seeing was meeting.
    new TurnStart_1.default('city-states-civ1:player/turn-start/met-on-sight', new Criterion_1.default(() => game.extension(CityState_1.cityStates).length > 0), new Effect_1.default((player) => (0, standing_1.standingCityStates)(game)
        .filter((cityState) => cityState !== player &&
        !(0, standing_1.haveMet)(game, player, cityState) &&
        (game.interactions
            .getByPlayers(player, cityState)
            .some((interaction) => interaction instanceof Sighting_1.default &&
            interaction.seer() === player) ||
            knowsBorders(player, cityState)))
        .forEach((cityState) => meetSeen(player, cityState)))), new Created_1.default('city-states-civ1:interaction/created/peace-on-meeting', new Criterion_1.default((interaction) => interaction instanceof Contact_1.default), new Effect_1.default((interaction) => {
        const [one, other] = interaction.players();
        keepPeace(one, other);
    })), 
    // However a peace is made, the war they began is over.
    new Created_1.default('city-states-civ1:interaction/created/peace-made', new Criterion_1.default((interaction) => interaction instanceof Peace_1.default), new Effect_1.default((interaction) => {
        const [one, other] = interaction.players(), sides = sidesOf(one, other);
        if (sides !== null) {
            (0, standing_1.endWar)(game, sides.player, sides.cityState);
        }
    })), new Interaction_1.default('city-states-civ1:negotiation/interaction/no-talks', new Criterion_1.default((interaction, negotiation) => interaction instanceof Initiate_1.default &&
        !(negotiation instanceof OpenedTalks_1.default) &&
        between(negotiation.players()[0], negotiation.players()[1])), new Effect_1.default((_, negotiation) => {
        const [one, other] = negotiation.players(), sides = sidesOf(one, other);
        negotiation.proceed(new Terminate_1.default(one, negotiation, game.rules));
        // Not a city state's own call to join its war (`callToWar`), which no one asked for.
        if (sides !== null &&
            (0, warCall_1.pendingCalls)(dependencies, sides.cityState, sides.player).length ===
                0 &&
            (0, warCall_1.warCallIn)(dependencies, negotiation) === null) {
            game.engine.emit('city-state:no-talks', sides.player, sides.cityState);
        }
    })), new TurnStart_1.default('city-states-civ1:player/turn-start/keep-peace', new Criterion_1.default(() => game.extension(CityState_1.cityStates).length > 0), new Effect_1.default((player) => (0, standing_1.standingCityStates)(game)
        .filter((cityState) => cityState !== player && (0, standing_1.haveMet)(game, player, cityState))
        .forEach((cityState) => keepPeace(player, cityState)))), new Expired_1.default('city-states-civ1:declaration/expired/peace-broken', new Criterion_1.default((declaration) => declaration instanceof Peace_1.default), new Effect_1.default((declaration, by = null) => {
        const [one, other] = declaration.players(), sides = sidesOf(one, other);
        if (sides !== null && by === sides.player) {
            (0, standing_1.wrong)(game, sides.player, sides.cityState);
            return;
        }
        keepPeace(one, other);
    })), 
    // Every attack they make in such a war puts off its peace, won or lost.
    new Defeated_1.default(exports.WAR_GOES_ON, new Criterion_1.default((loser, winner) => winner !== null && isAtWar(loser.player(), winner.player())), new Effect_1.default((loser, winner, action) => {
        var _a;
        const { player, cityState } = sidesOf(loser.player(), winner.player());
        if (((_a = action === null || action === void 0 ? void 0 : action.unit().player()) !== null && _a !== void 0 ? _a : player) === player) {
            (0, standing_1.fought)(game, player, cityState);
        }
    })), new MayNegotiate_1.default('city-states-civ1:player/may-negotiate/not-city-states', new Criterion_1.default(between), new Effect_1.default(() => false)), new MayOpenTalks_1.default('city-states-civ1:player/may-open-talks/not-at-war', new Criterion_1.default(isAtWar), new Effect_1.default(() => false)), 
    // Civilization's computer players talk each other into ending a peace with an enemy.
    new TermValid_1.default('city-states-civ1:deal/valid/not-against-a-friend', new Criterion_1.default((term) => term instanceof EndTreatyTerm_1.default), new Criterion_1.default((term) => {
        const ending = term;
        return (!(0, isHuman_1.default)(ending.from(), game.clients) &&
            (0, cityStateOf_1.isCityState)(game, ending.with()) &&
            (0, standing_1.standingWith)(game, ending.from(), ending.with()) !== 'none');
    }), new Effect_1.default(() => false)), new AtPeace_1.default('city-states-civ1:at-peace', new Effect_1.default((player, cityState) => (0, standing_2.atPeace)(dependencies, player, cityState))), new PeaceMade_1.default('city-states-civ1:peace-made', new Effect_1.default((player, cityState) => (0, declareWar_1.makePeace)(dependencies, player, cityState))));
    game.strategies.register(new TakeCityState_1.default(game));
};
exports.registerRelations = registerRelations;
exports.default = exports.registerRelations;
//# sourceMappingURL=registerRelations.js.map