import {
  knowsOfLand,
  landCost,
  standingCityStates,
  tellOfLand,
} from '@civ-clone/base-city-state-influence/standing';
import Action from '@civ-clone/core-unit/Action';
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
import isHuman from '@civ-clone/civ1-difficulty/isHuman';
import treatyPartner from '@civ-clone/civ1-unit/lib/treatyPartner';
import { isCityState } from '@civ-clone/base-city-state/cityStateOf';

const isArmed = (unit: Unit): boolean => unit.attack().value() > 0,
  // It can attack, or carries units that can.
  isMilitary = (game: Game, unit: Unit): boolean =>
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
 *  on dry land its city could work, but not what another player's city is on or is working, nor what one of the player's
 *  own could work. Not only those it's working, as Civilization's
 *  treaties have it: a city stops working a tile as soon as another player's unit is there.
 */
export const isLandOf = (
  game: Game,
  player: Player,
  cityState: Player,
  tile: Tile
): boolean =>
  claimedBy(game, cityState).includes(tile) &&
  (holderOf(tile) === cityState ||
    (tile.isLand() &&
      [
        game.cities.getByTile(tile),
        game.workedTiles.getByTile(tile)?.city(),
      ].every((city) => !city || city.player() === cityState) &&
      !game.cities
        .getByPlayer(player)
        .some((city) => city.tiles().includes(tile))));

/**
 * A city state's land. A move onto the land of anyone you have a treaty with breaks it, by Civilization's rules, but a city
 *  state's is open to all, and only what a player does there (an attack, pillaging) breaks its peace:
 *
 * - a unit that can't attack comes and goes for nothing;
 * - each turn a player ends with military units there, any that can attack, costs them influence, unless they're its
 *   friend (`OnLand`), which they're told as the first of them gets there (`tellOfLand`);
 * - computer players' military units go round it where that would cost them, as they do any treaty partner's: they'd
 *   lose influence for a short cut.
 */
export const registerLand = (game: Game): void => {
  game.rules.register(
    new MayEnterLand(
      'city-states-civ1:unit/may-enter-land/city-state',
      new Criterion((unit: Unit, tile: Tile, partner: Player): boolean =>
        isCityState(game, partner)
      ),
      new Effect((): boolean => true)
    ),
    new Impassable(
      'city-states-civ1:unit/impassable/costly-land',
      new Criterion(
        (unit: Unit): boolean =>
          isMilitary(game, unit) && !isHuman(unit.player(), game.clients)
      ),
      new Criterion((unit: Unit, to: Tile, from: Tile = unit.tile()) => {
        const partner = treatyPartner(
          unit,
          to,
          game.interactions,
          game.tileImprovements,
          game.workedTiles
        );

        return (
          partner !== null &&
          isCityState(game, partner) &&
          // Already inside its borders, they find their way out. A path finder asks with `from` as `to` for a step from a
          //  tile the player doesn't know.
          (from === to || holderOf(from) !== partner) &&
          landCost(game, unit.player(), partner) > 0
        );
      }),
      new Effect((): boolean => true)
    ),
    new OnLand(
      'city-states-civ1:player/on-land',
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
      'city-states-civ1:unit/moved/onto-land',
      new Criterion((unit: Unit): boolean => isMilitary(game, unit)),
      new Effect((unit: Unit, action: Action): void => {
        const player = unit.player();

        standingCityStates(game)
          .filter(
            (cityState) =>
              cityState !== player &&
              isLandOf(game, player, cityState, unit.tile()) &&
              // Or they've only just met.
              (!knowsOfLand(player, cityState) ||
                !isLandOf(game, player, cityState, action.from()))
          )
          .forEach((cityState) => tellOfLand(game, player, cityState));
      })
    )
  );
};

export default registerLand;
