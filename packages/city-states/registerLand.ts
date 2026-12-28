import {
  knowsOfLand,
  landCost,
  standingCityStates,
  tellOfLand,
} from '@civ-clone/base-city-state-influence/standing';
import Action from '@civ-clone/core-unit/Action';
import Air from '@civ-clone/base-unit-type-air/Air';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Impassable from '@civ-clone/core-world-path/Rules/Impassable';
import MayEnterLand from '@civ-clone/base-diplomacy/Rules/MayEnterLand';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import OnLand from '@civ-clone/base-city-state-influence/Rules/OnLand';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { heldBy, holderOf } from '@civ-clone/core-territory/TileOwner';
import { isA } from '@civ-clone/core-unit/traits';
import isHuman from '@civ-clone/base-difficulty/lib/isHuman';
import { isCityState } from '@civ-clone/base-city-state/cityStateOf';

// Aircraft pass over: no treaty is broken by them, by Civilization's rules, and no one minds them here.
const isArmed = (unit: Unit): boolean =>
  !isA(unit, Air) && unit.attack().value() > 0;

/** Whether `unit` is one a city state minds on its land: it can attack, or carries units that can. Aircraft aren't. */
export const isMilitary = (game: Game, unit: Unit): boolean =>
  isArmed(unit) ||
  game.transports
    .getByTransport(unit as any)
    .some((manifest) => isArmed(manifest.unit()));

// The tiles `cityState` could count as its land: what its cities hold, where the game has borders, or else could work.
const claimedBy = (game: Game, cityState: Player): Tile[] =>
  game.cities
    .getByPlayer(cityState)
    .flatMap((city): Tile[] => heldBy(city) ?? city.tiles().entries());

/**
 * Whether `cityState` counts `player` as being on its land at `tile`: inside its borders, where the game has them, or else
 *  on dry land that its city could work and no one else's could. Not only what it's working, as Civilization's treaties
 *  have it: a city stops working a tile as soon as another player's unit is there, and so does anyone else's.
 */
export const isLandOf = (
  game: Game,
  player: Player,
  cityState: Player,
  tile: Tile
): boolean =>
  player !== cityState &&
  claimedBy(game, cityState).includes(tile) &&
  (holderOf(tile) === cityState ||
    (holderOf(tile) === null &&
      tile.isLand() &&
      !game.cities
        .entries()
        .some(
          (city) =>
            city.player() !== cityState &&
            !city.destroyed() &&
            city.tiles().includes(tile)
        )));

/** The city state whose land `tile` is, where being there with military units costs `player` influence, or `null`. */
export const landKeptOff = (
  game: Game,
  player: Player,
  tile: Tile
): Player | null =>
  standingCityStates(game).find(
    (cityState) =>
      isLandOf(game, player, cityState, tile) &&
      landCost(game, player, cityState) > 0
  ) ?? null;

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
export const registerLand = (game: Game, prefix: string): void => {
  game.rules.register(
    new MayEnterLand(
      `${prefix}:unit/may-enter-land/city-state`,
      new Criterion((unit: Unit, tile: Tile, partner: Player): boolean =>
        isCityState(game, partner)
      ),
      new Effect((): boolean => true)
    ),
    new Impassable(
      `${prefix}:unit/impassable/costly-land`,
      // A route asks of every step, and working out a unit's attack is the dearest, so it's asked last.
      new Criterion(
        (unit: Unit): boolean => !isHuman(unit.player(), game.clients)
      ),
      new Criterion(
        (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean => {
          const cityState = landKeptOff(game, unit.player(), to);

          return (
            cityState !== null &&
            // Already on its land, they find their way out. A path finder asks with `from` as `to` for a step from a tile
            //  the player doesn't know.
            (from === to || !isLandOf(game, unit.player(), cityState, from))
          );
        }
      ),
      new Criterion((unit: Unit): boolean => isMilitary(game, unit)),
      new Effect((): boolean => true)
    ),
    new OnLand(
      `${prefix}:player/on-land`,
      new Effect((player: Player, cityState: Player): boolean =>
        claimedBy(game, cityState).some(
          (tile) =>
            game.units
              .getByTile(tile)
              .some(
                (unit: Unit): boolean =>
                  unit.player() === player && isArmed(unit)
              ) && isLandOf(game, player, cityState, tile)
        )
      )
    ),
    new Moved(
      `${prefix}:unit/moved/onto-land`,
      new Effect((unit: Unit, action: Action): void => {
        const player = unit.player();

        standingCityStates(game)
          .filter(
            (cityState) =>
              cityState !== player &&
              isLandOf(game, player, cityState, unit.tile()) &&
              // Or they've only just met.
              (!knowsOfLand(player, cityState) ||
                !isLandOf(game, player, cityState, action.from())) &&
              isMilitary(game, unit)
          )
          .forEach((cityState) => tellOfLand(game, player, cityState));
      })
    )
  );
};

export default registerLand;
