import {
  atWarWith,
  endWar,
  fought,
  haveMet,
  seeksInfluence,
  standingCityStates,
  standingWith,
  stands,
  wrong,
} from '@civ-clone/base-city-state-influence/standing';
import AtPeace from '@civ-clone/base-city-state-influence/Rules/AtPeace';
import Action from '@civ-clone/core-unit/Action';
import CityStateDiplomacy from './lib/CityStateDiplomacy';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import Criterion from '@civ-clone/core-rule/Criterion';
import Declaration from '@civ-clone/core-diplomacy/Declaration';
import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import Effect from '@civ-clone/core-rule/Effect';
import Expired from '@civ-clone/core-diplomacy/Rules/Declaration/Expired';
import Game from '@civ-clone/core-game/Game';
import Initiate from '@civ-clone/core-diplomacy/Negotiation/Initiate';
import Interaction, {
  IInteraction,
} from '@civ-clone/core-diplomacy/Interaction';
import InteractionCreated from '@civ-clone/core-diplomacy/Rules/Interaction/Created';
import MayNegotiate from '@civ-clone/library-diplomacy/Rules/Player/MayNegotiate';
import MayOpenTalks from '@civ-clone/base-diplomacy/Rules/MayOpenTalks';
import Negotiation from '@civ-clone/core-diplomacy/Negotiation';
import NegotiationInteraction from '@civ-clone/core-diplomacy/Rules/Negotiation/Interaction';
import OpenedTalks from '@civ-clone/base-diplomacy/OpenedTalks';
import Peace from '@civ-clone/base-diplomacy-declaration-peace/Peace';
import PeaceMade from '@civ-clone/base-city-state-influence/Rules/PeaceMade';
import Player from '@civ-clone/core-player/Player';
import Sighting from '@civ-clone/base-diplomacy-interaction-contact/Sighting';
import TakeCityState from './Strategies/TakeCityState';
import Term from '@civ-clone/core-deal/Term';
import TermValid from '@civ-clone/core-deal/Rules/TermValid';
import Terminate from '@civ-clone/core-diplomacy/Negotiation/Terminate';
import Tile from '@civ-clone/core-world/Tile';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import VisibilityChanged from '@civ-clone/core-player-world/Rules/Player/VisibilityChanged';
import { cityStates } from '@civ-clone/base-city-state/CityState';
import { heldBy, holderOf } from '@civ-clone/core-territory/TileOwner';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import isHuman from '@civ-clone/base-difficulty/lib/isHuman';
import { isCityState } from '@civ-clone/base-city-state/cityStateOf';
import makeContact from '@civ-clone/base-diplomacy-interaction-contact/makeContact';

/** The id of the rule by which a battle puts off a city state's peace, in the glue package `prefix`. */
export const warGoesOn = (prefix: string): string =>
  `${prefix}:unit/defeated/war-goes-on`;

/**
 * War and peace with a city state, in the rule set's own terms (`diplomacy`): in Civilization's, any two who have met
 *  without a treaty are at war, and in Civilization II's, they aren't until one of them goes to it. The ids of its rules
 *  start with `prefix`, the glue package's. In either:
 *
 * - a player who sees its city, or a tile inside its borders where the game has them (Culture), has met it, however they
 *   came to see it: a map they were shown, say. The rule sets themselves have the player know of whoever's city they see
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
export const registerRelations = (
  game: Game,
  prefix: string,
  diplomacy: CityStateDiplomacy
): void => {
  const between = (one: Player, other: Player): boolean =>
      isCityState(game, one) || isCityState(game, other),
    // A pair's city state and the player who isn't one, or null for a pair of any other kind.
    sidesOf = (
      one: Player,
      other: Player
    ): { player: Player; cityState: Player } | null =>
      isCityState(game, one) === isCityState(game, other)
        ? null
        : isCityState(game, one)
        ? { player: other, cityState: one }
        : { player: one, cityState: other },
    isAtWar = (one: Player, other: Player): boolean => {
      const sides = sidesOf(one, other);

      return sides !== null && atWarWith(game, sides.player, sides.cityState);
    },
    keepPeace = (one: Player, other: Player): void => {
      if (
        between(one, other) &&
        !isBarbarian(one) &&
        !isBarbarian(other) &&
        !isAtWar(one, other)
      ) {
        diplomacy.makePeace(one, other);
      }
    },
    // Whether `player` knows a tile inside `cityState`'s borders, in a game that has them.
    knowsBorders = (player: Player, cityState: Player): boolean => {
      const playerWorld = game.playerWorlds
        .getBy('player', player)
        .find((candidate) => candidate.player() === player);

      return (
        playerWorld !== undefined &&
        game.cities
          .getByPlayer(cityState)
          .some((city) =>
            (heldBy(city) ?? []).some((tile) => playerWorld.includes(tile))
          )
      );
    },
    meetSeen = (player: Player, cityState: Player): void => {
      if (
        isCityState(game, cityState) &&
        seeksInfluence(game, player) &&
        stands(game, cityState)
      ) {
        makeContact(
          game.interactions,
          player,
          cityState,
          game.rules,
          game.turn
        );
      }
    };

  game.rules.register(
    new VisibilityChanged(
      `${prefix}:player/visibility-changed/met-on-sight`,
      new Criterion((): boolean => game.extension(cityStates).length > 0),
      new Effect((tile: Tile, player: Player): void => {
        const seen = game.cities.getByTile(tile)?.player() ?? holderOf(tile);

        if (seen !== null) {
          meetSeen(player, seen);
        }
      })
    ),
    // One whose city was founded on a tile they knew, or whose borders have grown over one, and those seen in a game saved
    //  before seeing was meeting.
    new TurnStart(
      `${prefix}:player/turn-start/met-on-sight`,
      new Criterion((): boolean => game.extension(cityStates).length > 0),
      new Effect((player: Player): void =>
        standingCityStates(game)
          .filter(
            (cityState) =>
              cityState !== player &&
              !haveMet(game, player, cityState) &&
              (game.interactions
                .getByPlayers(player, cityState)
                .some(
                  (interaction) =>
                    interaction instanceof Sighting &&
                    interaction.seer() === player
                ) ||
                knowsBorders(player, cityState))
          )
          .forEach((cityState) => meetSeen(player, cityState))
      )
    ),
    new InteractionCreated(
      `${prefix}:interaction/created/peace-on-meeting`,
      new Criterion(
        (interaction: Interaction): boolean => interaction instanceof Contact
      ),
      new Effect((interaction: Interaction): void => {
        const [one, other] = interaction.players();

        keepPeace(one, other);
      })
    ),
    // However a peace is made, the war they began is over.
    new InteractionCreated(
      `${prefix}:interaction/created/peace-made`,
      new Criterion(
        (interaction: Interaction): boolean => interaction instanceof Peace
      ),
      new Effect((interaction: Interaction): void => {
        const [one, other] = interaction.players(),
          sides = sidesOf(one, other);

        if (sides !== null) {
          endWar(game, sides.player, sides.cityState);
        }
      })
    ),
    new NegotiationInteraction(
      `${prefix}:negotiation/interaction/no-talks`,
      new Criterion(
        (interaction: IInteraction, negotiation: Negotiation): boolean =>
          interaction instanceof Initiate &&
          !(negotiation instanceof OpenedTalks) &&
          between(negotiation.players()[0], negotiation.players()[1])
      ),
      new Effect((_: IInteraction, negotiation: Negotiation): void => {
        const [one, other] = negotiation.players(),
          sides = sidesOf(one, other);

        negotiation.proceed(new Terminate(one, negotiation, game.rules));

        if (
          sides !== null &&
          !diplomacy.isUnasked(negotiation, sides.player, sides.cityState)
        ) {
          game.engine.emit(
            'city-state:no-talks',
            sides.player,
            sides.cityState
          );
        }
      })
    ),
    new TurnStart(
      `${prefix}:player/turn-start/keep-peace`,
      new Criterion((): boolean => game.extension(cityStates).length > 0),
      new Effect((player: Player): void =>
        standingCityStates(game)
          .filter(
            (cityState) =>
              cityState !== player && haveMet(game, player, cityState)
          )
          .forEach((cityState) => keepPeace(player, cityState))
      )
    ),
    new Expired(
      `${prefix}:declaration/expired/peace-broken`,
      new Criterion(
        (declaration: Declaration): boolean => declaration instanceof Peace
      ),
      new Effect((declaration: Declaration, by: Player | null = null): void => {
        const [one, other] = declaration.players(),
          sides = sidesOf(one, other);

        if (sides !== null && by === sides.player) {
          wrong(game, sides.player, sides.cityState);

          return;
        }

        keepPeace(one, other);
      })
    ),
    // Every attack they make in such a war puts off its peace, won or lost.
    new Defeated(
      warGoesOn(prefix),
      new Criterion(
        (loser: Unit, winner: Unit | null): boolean =>
          winner !== null && isAtWar(loser.player(), winner.player())
      ),
      new Effect((loser: Unit, winner: Unit, action: Action | null): void => {
        const { player, cityState } = sidesOf(loser.player(), winner.player())!;

        if ((action?.unit().player() ?? player) === player) {
          fought(game, player, cityState);
        }
      })
    ),
    new MayNegotiate(
      `${prefix}:player/may-negotiate/not-city-states`,
      new Criterion(between),
      new Effect((): boolean => false)
    ),
    new MayOpenTalks(
      `${prefix}:player/may-open-talks/not-at-war`,
      new Criterion(isAtWar),
      new Effect((): boolean => false)
    ),
    // The rule sets' computer players talk each other into ending a peace with an enemy, or into a war.
    new TermValid(
      `${prefix}:deal/valid/not-against-a-friend`,
      new Criterion((term: Term): boolean => {
        const against = diplomacy.brokenBy(term);

        return (
          against !== null &&
          !isHuman(term.from(), game.clients) &&
          isCityState(game, against) &&
          standingWith(game, term.from(), against) !== 'none'
        );
      }),
      new Effect((): boolean => false)
    ),
    new AtPeace(
      `${prefix}:at-peace`,
      new Effect((player: Player, cityState: Player): boolean =>
        diplomacy.atPeace(player, cityState)
      )
    ),
    new PeaceMade(
      `${prefix}:peace-made`,
      new Effect((player: Player, cityState: Player): void =>
        diplomacy.makePeace(player, cityState)
      )
    )
  );

  game.strategies.register(new TakeCityState(game, diplomacy));
};

export default registerRelations;
