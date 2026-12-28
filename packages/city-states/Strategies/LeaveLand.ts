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
import isHuman from '@civ-clone/base-difficulty/lib/isHuman';
import isUnitAction from '@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction';
import { peacefulMoves } from '@civ-clone/base-strategy-ai/lib/Unit/followPath';
import { terrainFor } from '@civ-clone/base-strategy-ai/lib/Unit/reachable';

// How far out of its way a unit looks for a way off: further than any city's land goes.
const TILES_TRIED = 200;

// How many turns a unit remembers the steps it couldn't take, after the last of them: what stood in its way may have moved since.
const REMEMBERED_FOR = 10;

const stepBetween = (from: Tile, to: Tile): string =>
  [from.x(), from.y(), to.x(), to.y()].join();

/**
 * A computer player's military units leave a city state's land where being there costs influence: they were there before
 *  the two met, or while they were at war or friends. Their routes and steps go round it (`registerLand`), so they don't
 *  come back.
 */
export class LeaveLand extends AIStrategy {
  private _game: Game;
  // The steps each unit found it couldn't take (a rival's zone of control, or someone's treaty, stops it), so that it
  //  looks for another way rather than walk back and forth to the same one. Only since the game was loaded.
  private _blocked: WeakMap<Unit, { since: number; steps: Set<string> }> =
    new WeakMap();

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
      // A person's units are theirs to move.
      !isHuman(unit.player(), this._game.clients) &&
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

  // Answers whether it got off, or has made what moves it could: one that can't is left to the other strategies.
  private leave(player: Player, unit: Unit): boolean {
    const canGoOn = (): boolean =>
      unit.active() && unit.moves().value() >= 0.1 && this.isUnwelcome(unit);

    // Each step back is for a step it now knows it can't take, so it ends, even along a railroad where steps are free.
    for (let steps = 0; steps < TILES_TRIED && canGoOn(); steps++) {
      const step = this.nextStep(unit),
        from = unit.tile();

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

  private blockedFor(unit: Unit): Set<string> {
    const known = this._blocked.get(unit);

    return known !== undefined &&
      this._game.turn.value() - known.since < REMEMBERED_FOR
      ? known.steps
      : new Set();
  }

  // The first step of the shortest way off, by tiles no one else has a unit or a city on and steps not known to be blocked.
  //  A ship only takes one it can get back to the coast after.
  private nextStep(unit: Unit): Action | null {
    const canCross = terrainFor(unit)!,
      player = unit.player(),
      isOpen = (tile: Tile): boolean =>
        canCross(tile) &&
        [
          this._game.cities.getByTile(tile),
          ...this._game.units.getByTile(tile),
        ].every((there) => !there || there.player() === player),
      blocked = this.blockedFor(unit),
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

        // With no moves it's offered none, which says nothing of the way.
        if (unit.moves().value() < 0.1) {
          return;
        }

        const step = stepBetween(start, tile);

        if (
          first !== undefined &&
          this.knowledge().canReturnAfter(
            this.dependencies(),
            player,
            unit,
            first
          )
        ) {
          blocked.delete(step);
          seen.add(tile);
          queue.push({ tile, first });
        } else if (!blocked.has(step)) {
          blocked.add(step);
          this._blocked.set(unit, {
            since: this._game.turn.value(),
            steps: blocked,
          });
        }
      });

    for (let i = 0; i < queue.length && i < TILES_TRIED; i++) {
      const { tile, first } = queue[i];

      if (landKeptOff(this._game, player, tile) === null) {
        return first;
      }

      tile
        .getNeighbours()
        .filter(
          (next: Tile): boolean =>
            !seen.has(next) &&
            isOpen(next) &&
            !blocked.has(stepBetween(tile, next))
        )
        .forEach((next: Tile): void => {
          seen.add(next);
          queue.push({ tile: next, first });
        });
    }

    return null;
  }
}

export default LeaveLand;
