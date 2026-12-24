import {
  GiveGift,
  MakePeace,
} from '@civ-clone/base-city-state-influence/PlayerActions/CityStateActions';
import {
  Standing,
  atWarWith,
  giveGift,
  haveMet,
  influenceOf,
  makePeace,
  standingWith,
} from '@civ-clone/base-city-state-influence/standing';
import {
  cityStateById,
  cityStateReport,
} from '@civ-clone/base-city-state-influence/report';
import type {
  Occasion,
  Present,
} from '@civ-clone/base-city-state-influence/presents';
import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
import Attribute from '@civ-clone/core-civilization/Attribute';
import type { BuildingStyle } from '@civ-clone/ui-worker-client/workerRules';
import type Civilization from '@civ-clone/core-civilization/Civilization';
import Giblite from '@civ-clone/base-civilizations/Giblite/Giblite';
import Hormuzi from '@civ-clone/base-civilizations/Hormuzi/Hormuzi';
import Monegasque from '@civ-clone/base-civilizations/Monegasque/Monegasque';
import Notification from '@civ-clone/ui-protocol/Notification';
import Player from '@civ-clone/core-player/Player';
import Ragusan from '@civ-clone/base-civilizations/Ragusan/Ragusan';
import Sidonian from '@civ-clone/base-civilizations/Sidonian/Sidonian';
import Singaporean from '@civ-clone/base-civilizations/Singaporean/Singaporean';
import Vatican from '@civ-clone/base-civilizations/Vatican/Vatican';
import Venetian from '@civ-clone/base-civilizations/Venetian/Venetian';
import added from '@civ-clone/city-states/added';
import { contribute } from '@civ-clone/ui-worker-client/contributions';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { heldBy } from '@civ-clone/core-territory/TileOwner';
import { influences } from '@civ-clone/base-city-state-influence/Influence';
import { instance as attributeRegistryInstance } from '@civ-clone/core-civilization/AttributeRegistry';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';
import { typeOf } from '@civ-clone/base-city-state-influence/types';

/** The tradition each city state's buildings are built in, for the 3D map (`BuildingStyle`), by where it is. */
export const buildingStyles: readonly [typeof Civilization, BuildingStyle][] = [
  [Monegasque, 'stone'],
  [Giblite, 'earthen'],
  [Hormuzi, 'earthen'],
  [Venetian, 'stone'],
  [Singaporean, 'eastern'],
  [Sidonian, 'earthen'],
  [Ragusan, 'stone'],
  [Vatican, 'stone'],
];

// The City states add-on's worker part, after the game's worker rules: each city state it brought gets its
//  `buildingStyle` attribute, which the 3D map reads with its other attributes.
buildingStyles
  .filter(([CivilizationType]) => added.includes(CivilizationType))
  .forEach(([CivilizationType, style]) =>
    attributeRegistryInstance.register(
      new Attribute(CivilizationType, 'buildingStyle', style)
    )
  );

const civilizationOf = (player: Player): string =>
  typeNameOf(player.civilization().sourceClass());

/**
 * Where `cityState` is, by what `player` knows: its city, or the nearest tile to it they've seen inside its borders, or
 *  null when they've only met its units.
 */
export const placeOf = (
  player: Player,
  cityState: Player
): { x: number; y: number } | null => {
  const playerWorld = defaultGame.playerWorlds
      .getBy('player', player)
      .find((candidate) => candidate.player() === player),
    [nearest] =
      playerWorld === undefined
        ? []
        : defaultGame.cities
            .getByPlayer(cityState)
            .flatMap((city) =>
              [city.tile(), ...(heldBy(city) ?? [])]
                .filter((tile) => playerWorld.includes(tile))
                .map((tile) => ({
                  tile,
                  distance: city.tile().distanceFrom(tile),
                }))
            )
            .sort((a, b) => a.distance - b.distance);

  return nearest === undefined
    ? null
    : { x: nearest.tile.x(), y: nearest.tile.y() };
};

// What a notice says of a player's standing with a city state now, and why, as the end of its translation's key.
const standingContext = (
  player: Player,
  cityState: Player,
  now: Standing,
  was: Standing,
  ally: Player | null
): string =>
  now === 'ally'
    ? 'ally'
    : now === 'friend' && was === 'none'
    ? 'friend'
    : defaultGame.extension(influences).between(player, cityState) === null
    ? 'fallen'
    : atWarWith(defaultGame, player, cityState)
    ? 'war'
    : was === 'ally' && ally !== null
    ? haveMet(defaultGame, player, ally)
      ? 'outdone'
      : 'outdone-unmet'
    : was === 'ally'
    ? 'not-ally'
    : 'not-friend';

contribute('@civ-clone/ui-city-states', {
  // What each city state they've met is to them, for the report: to them alone.
  playerKeys: ['cityStates'],
  actionHandlers: [
    [
      GiveGift,
      async (ctx, action): Promise<boolean> => {
        const player = ctx.player(),
          cityState = cityStateById(defaultGame, player, action.cityState);

        if (cityState === null) {
          return false;
        }

        const was = standingWith(defaultGame, player, cityState),
          isTaken = giveGift(
            defaultGame,
            player,
            cityState,
            Number(action.gold),
            Number(action.worth)
          );

        // Where it changes how they stand, they're told of that instead.
        if (!isTaken || standingWith(defaultGame, player, cityState) === was) {
          defaultGame.engine.emit(
            'city-states:gift',
            player,
            cityState,
            isTaken
          );
        }

        return false;
      },
    ],
    [
      MakePeace,
      async (ctx, action): Promise<boolean> => {
        const player = ctx.player(),
          cityState = cityStateById(defaultGame, player, action.cityState);

        if (cityState !== null && makePeace(defaultGame, player, cityState)) {
          defaultGame.engine.emit('city-states:peace', player, cityState);
        }

        return false;
      },
    ],
  ],
  notifications: [
    [
      'city-state:met',
      (ctx, player: Player, cityState: Player, presents: Present[]) => {
        const Type = typeOf(defaultGame, cityState),
          gold = presents
            .filter(({ kind }) => kind === 'Gold')
            .reduce((total, { amount }) => total + amount, 0);

        return player !== ctx.player() || ctx.watching || Type === null
          ? null
          : new Notification(
              'CityStates.met',
              {
                civilization: civilizationOf(cityState),
                type: typeNameOf(Type),
                ...(gold > 0 ? { context: 'welcome', gold } : {}),
              },
              true
            );
      },
    ],
    [
      'city-state:present',
      (
        ctx,
        player: Player,
        cityState: Player,
        occasion: Occasion,
        { amount, kind }: Present
      ) =>
        player !== ctx.player() ||
        ctx.watching ||
        // The notice of their meeting tells of it.
        (occasion === 'met' && kind === 'Gold')
          ? null
          : new Notification(
              'CityStates.present',
              {
                amount,
                civilization: civilizationOf(cityState),
                // How it's worded, by what it is: an add-on with a kind of its own adds its words.
                context: kind,
              },
              true
            ),
    ],
    [
      'city-state:standing-changed',
      (
        ctx,
        player: Player,
        cityState: Player,
        now: Standing,
        was: Standing,
        ally: Player | null
      ) => {
        if (player !== ctx.player() || ctx.watching) {
          return null;
        }

        const context = standingContext(player, cityState, now, was, ally);

        return new Notification(
          'CityStates.standing',
          {
            civilization: civilizationOf(cityState),
            context,
            // Only one they've met is named.
            ...(context === 'outdone' ? { ally: civilizationOf(ally!) } : {}),
          },
          true
        );
      },
    ],
    [
      'city-state:on-land',
      (ctx, player: Player, cityState: Player, cost: number) =>
        player !== ctx.player() || ctx.watching
          ? null
          : new Notification(
              'CityStates.on-land',
              { civilization: civilizationOf(cityState), cost },
              true
            ),
    ],
    [
      'city-states:gift',
      (ctx, player: Player, cityState: Player, isTaken: boolean) =>
        player !== ctx.player() || ctx.watching
          ? null
          : new Notification(
              'CityStates.gift',
              {
                civilization: civilizationOf(cityState),
                context: isTaken ? 'taken' : 'refused',
                influence: influenceOf(defaultGame, player, cityState),
              },
              true
            ),
    ],
    [
      'city-state:no-talks',
      (ctx, player: Player, cityState: Player) =>
        player !== ctx.player() || ctx.watching
          ? null
          : new Notification(
              'CityStates.no-talks',
              { civilization: civilizationOf(cityState) },
              true
            ),
    ],
    [
      'city-states:peace',
      (ctx, player: Player, cityState: Player) =>
        player !== ctx.player() || ctx.watching
          ? null
          : new Notification(
              'CityStates.peace',
              { civilization: civilizationOf(cityState) },
              true
            ),
    ],
  ],
  requests: {
    // Whether an order of theirs would be heard now. A watcher isn't answered at all.
    'city-states:heard': (_, { isOnTurn }) => isOnTurn(),
  },
});

defaultGame.additionalData.register(
  new AdditionalData(Player, 'cityStates', (player: Player) =>
    cityStateReport(defaultGame, player).map((cityState) => ({
      ...cityState,
      at: placeOf(
        player,
        defaultGame.players
          .entries()
          .find((player) => player.id() === cityState.id)!
      ),
    }))
  )
);
