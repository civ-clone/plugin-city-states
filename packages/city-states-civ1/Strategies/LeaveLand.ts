import { isMilitary, landKeptOff } from '../registerLand';
import AIStrategy from '@civ-clone/base-strategy-ai/Strategies/lib/AIStrategy';
import Action from '@civ-clone/core-unit/Action';
import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import activate from '@civ-clone/simple-ai-client/lib/Unit/activate';
import { breaksTreaty } from '@civ-clone/simple-ai-client/lib/Unit/moveUnit';
import civ1Knowledge from '@civ-clone/simple-ai-client/lib/Civ1/knowledge';
import { cityStates } from '@civ-clone/base-city-state/CityState';
import { dependenciesFor } from '@civ-clone/base-strategy-ai/lib/Dependencies';
import isUnitAction from '@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction';
import { peacefulMoves } from '@civ-clone/base-strategy-ai/lib/Unit/followPath';
import { terrainFor } from '@civ-clone/base-strategy-ai/lib/Unit/reachable';

// How far out of its way a unit looks for a way off: further than any city's land goes.
const TILES_TRIED = 200;

/**
 * A computer player's military units leave a city state's land where being there costs influence: they were there before
 *  the two met, or while they were at war or friends. Their routes and steps go round it (`registerLand`), so they don't
 *  come back.
 */
export class LeaveLand extends AIStrategy {
  private _game: Game;

  constructor(game: Game) {
    super(dependenciesFor(game), civ1Knowledge);

    this._game = game;
  }

  handles(action: PlayerAction): boolean {
    return (
      this._game.extension(cityStates).length > 0 &&
      (action instanceof BeforeTurn ||
        (isUnitAction(action) && this.isUnwelcome(action.value())))
    );
  }

  attempt(action: PlayerAction): boolean {
    if (action instanceof BeforeTurn) {
      this.wake(action.player());

      return true;
    }

    return isUnitAction(action) && this.leave(action.player(), action.value());
  }

  private isUnwelcome(unit: Unit): boolean {
    return (
      !unit.destroyed() &&
      isMilitary(this._game, unit) &&
      // One aboard a ship goes where the ship does.
      terrainFor(unit)?.(unit.tile()) === true &&
      landKeptOff(this._game, unit.player(), unit.tile()) !== null
    );
  }

  // One fortified or asleep there would never be asked again. One with no way off is left as it is.
  private wake(player: Player): void {
    this._game.units
      .getByPlayer(player)
      .filter(
        (unit: Unit): boolean =>
          !unit.active() &&
          this.isUnwelcome(unit) &&
          this.nextStep(unit) !== null
      )
      .forEach((unit: Unit): void => activate(unit));
  }

  // Answers whether it went anywhere: one that can't is left to the other strategies.
  private leave(player: Player, unit: Unit): boolean {
    let left = false;

    for (
      let steps = 0;
      steps < TILES_TRIED &&
      unit.active() &&
      unit.moves().value() >= 0.1 &&
      this.isUnwelcome(unit);
      steps++
    ) {
      const step = this.nextStep(unit),
        from = unit.tile();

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
  private nextStep(unit: Unit): Action | null {
    const canCross = terrainFor(unit)!,
      player = unit.player(),
      isOpen = (tile: Tile): boolean =>
        canCross(tile) &&
        [
          this._game.cities.getByTile(tile),
          ...this._game.units.getByTile(tile),
        ].every((there) => !there || there.player() === player),
      start = unit.tile(),
      seen = new Set<Tile>([start]),
      queue: { tile: Tile; first: Action }[] = [];

    start
      .getNeighbours()
      .filter(isOpen)
      .forEach((tile: Tile): void => {
        const [first] = peacefulMoves(unit.actions(tile)).filter(
          (action) => !breaksTreaty(action)
        );

        if (first !== undefined) {
          seen.add(tile);
          queue.push({ tile, first });
        }
      });

    for (let i = 0; i < queue.length && i < TILES_TRIED; i++) {
      const { tile, first } = queue[i];

      if (landKeptOff(this._game, player, tile) === null) {
        return first;
      }

      tile
        .getNeighbours()
        .filter((next: Tile): boolean => !seen.has(next) && isOpen(next))
        .forEach((next: Tile): void => {
          seen.add(next);
          queue.push({ tile: next, first });
        });
    }

    return null;
  }
}

export default LeaveLand;
