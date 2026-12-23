import {
  DEFENDERS,
  STRANDED_TURNS,
  SURE,
  improvementsIn,
  insteadOf,
  isPart,
  isWonder,
} from '../lib/atHome';
import {
  defendersIn,
  isDefender,
  isDefenderType,
  wantsDefender,
  wantsUnit,
} from '@civ-clone/simple-ai-client/lib/City/defence';
import AIStrategy from '@civ-clone/base-strategy-ai/Strategies/lib/AIStrategy';
import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import City from '@civ-clone/core-city/City';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import FoundsCities from '@civ-clone/base-unit-trait-founds-cities/FoundsCities';
import Game from '@civ-clone/core-game/Game';
import Knowledge from '@civ-clone/base-strategy-ai/lib/Knowledge';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import TerrainWork from '@civ-clone/base-strategy-terrain-work/Strategies/Unit/TerrainWork';
import Terraforms from '@civ-clone/base-unit-trait-terraforms/Terraforms';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import activate from '@civ-clone/simple-ai-client/lib/Unit/activate';
import buildItemInCity, {
  ProductionPolicy,
  defaultProductionPolicy,
} from '@civ-clone/simple-ai-client/lib/Civ1/buildItemInCity';
import civ1Knowledge from '@civ-clone/simple-ai-client/lib/Civ1/knowledge';
import civ1StandDownPolicy from '@civ-clone/simple-ai-client/lib/Civ1/standDown';
import { civ1TerrainPolicy } from '@civ-clone/simple-ai-client/lib/Civ1/terrain';
import Dependencies, {
  dependenciesFor,
} from '@civ-clone/base-strategy-ai/lib/Dependencies';
import garrison from '@civ-clone/simple-ai-client/lib/Unit/garrison';
import { hasTrait } from '@civ-clone/core-unit/traits';
import idleWorker from '@civ-clone/simple-ai-client/lib/Unit/idleWorker';
import { isCityState } from '@civ-clone/base-city-state/cityStateOf';
import isUnitAction from '@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction';
import { lookupActions } from '@civ-clone/base-strategy-ai/lib/actionLookup';
import { netShields } from '@civ-clone/simple-ai-client/lib/City/buildTime';
import standDown from '@civ-clone/simple-ai-client/lib/Unit/standDown';
import strength from '@civ-clone/core-unit/strength';
import { travelToPathEnd } from '@civ-clone/simple-ai-client/lib/Unit/moveUnit';
import unitTurnContextFor from '@civ-clone/base-strategy-ai/Strategies/lib/unitTurnContextFor';

// With no shields to spare, a city would lose another unit as soon as it was built, or one it has.
const couldKeepAnother = (city: City): boolean => netShields(city) >= 1;

/** Civilization's judgement, but for how well it guards its city. */
export const cityStateKnowledge: Knowledge = {
  ...civ1Knowledge,
  defendersWanted: (dependencies, city) =>
    Math.max(
      defendersIn(dependencies, city).length !== 1 || couldKeepAnother(city)
        ? DEFENDERS
        : 1,
      civ1Knowledge.defendersWanted(dependencies, city)
    ),
  // One away is called in even so.
  defendersKept: (dependencies, city) =>
    Math.max(DEFENDERS, civ1Knowledge.defendersKept(dependencies, city)),
};

/** What a city state's city builds: it sends no one exploring, and one Settlers is enough to work its land. */
export const cityStatePolicy: ProductionPolicy = {
  ...defaultProductionPolicy,
  explorers: 0,
  explorersPerCity: 0,
  maxExplorers: 0,
  settlers: 1,
  settlersPerCity: 0,
  // No army for its own sake: more units than its guard only wait in the city.
  needs: { ...defaultProductionPolicy.needs, army: 0 },
};

/**
 * A city state's computer player keeps to its city. Once that's founded, its units guard it, attack only an enemy next
 *  to them that they're much stronger than, and come home if they're away; its Settlers work the land around it; and it builds
 *  for itself, never to explore, to settle, to go to war elsewhere or for the space race.
 *
 * It takes these choices from the rule set's own strategies, and leaves it the rest: research, government, taxes and
 *  keeping order.
 */
export class StayHome extends AIStrategy {
  private _game: Game;
  private _terrainWork: TerrainWork;
  // The Wonder each city is building only for want of an improvement: only since the game was loaded.
  private _filling: WeakMap<City, object> = new WeakMap();
  // The size of the city each worker was built in, before the worker took a citizen. Only since the game was loaded.
  private _builtAt: WeakMap<Unit, number> = new WeakMap();
  // That size, for each city that lost a worker it couldn't support: it would only lose another, and perhaps a soldier
  //  with it, until it has grown. Only since the game was loaded.
  private _overreached: WeakMap<City, number> = new WeakMap();
  // The tiles each unit away from home has been on, and when it last came to a new one: only since the game was loaded.
  private _away: WeakMap<Unit, { tiles: Set<Tile>; turn: number }> =
    new WeakMap();

  constructor(game: Game) {
    const dependencies = dependenciesFor(game);

    super(dependencies, cityStateKnowledge);

    this._game = game;
    this._terrainWork = new TerrainWork(
      dependencies,
      cityStateKnowledge,
      civ1TerrainPolicy,
      travelToPathEnd
    );

    game.engine.on(
      'city:building-complete',
      (cityBuild: CityBuild, built: unknown): void => {
        const city = cityBuild.city();

        if (
          built instanceof Unit &&
          isCityState(game, city.player()) &&
          built.hasTrait(Terraforms)
        ) {
          this._builtAt.set(built, this.sizeOf(city));
        }
      }
    );
    // The city may have grown again since it built the worker. One from before the game was loaded took a citizen.
    game.engine.on('unit:unsupported', (city: City, unit: Unit): void => {
      if (isCityState(game, city.player()) && unit.hasTrait(Terraforms)) {
        this._overreached.set(
          city,
          this._builtAt.get(unit) ?? this.sizeOf(city) + 1
        );
      }
    });
  }

  /** Whether a city has grown since it built a worker it couldn't support, if it has. */
  canFound(city: City): boolean {
    return this.sizeOf(city) > (this._overreached.get(city) ?? 0);
  }

  handles(action: PlayerAction): boolean {
    return (
      (action instanceof BeforeTurn ||
        isUnitAction(action) ||
        action.value() instanceof CityBuild) &&
      isCityState(this._game, action.player()) &&
      this._game.cities.getByPlayer(action.player()).length > 0
    );
  }

  async attempt(action: PlayerAction): Promise<boolean> {
    if (action instanceof BeforeTurn) {
      this.forgetAbroad(action.player());
      this.callHome(action.player());
      this.reconsider(action.player());

      return true;
    }

    if (isUnitAction(action)) {
      await this.unitTurn(action);

      return true;
    }

    this.build(action.player(), action.value() as CityBuild);

    return true;
  }

  private sizeOf(city: City): number {
    return this._game.cityGrowth.getByCity(city)?.size() ?? 0;
  }

  private isWorker(item: object): boolean {
    return (
      Object.prototype.isPrototypeOf.call(Unit, item) &&
      [FoundsCities, Terraforms].some((TraitType) =>
        hasTrait(item as typeof Unit, TraitType, this.ruleRegistry())
      )
    );
  }

  // The rule set's choice, but for what's no use to it (`insteadOf`).
  private build(player: Player, cityBuild: CityBuild): void {
    const dependencies = this.dependencies(),
      knowledge = this.knowledge(),
      city = cityBuild.city();

    buildItemInCity(
      dependencies,
      player,
      this.memoryFor(player).targets,
      city,
      cityStatePolicy,
      knowledge
    );

    const chosen = cityBuild.building()?.item(),
      instead =
        chosen === undefined
          ? null
          : insteadOf(chosen, cityBuild.available(), {
              canFound: this.canFound(city),
              defenders: defendersIn(dependencies, city).length,
              isDefender: (item) =>
                Object.prototype.isPrototypeOf.call(Unit, item) &&
                isDefenderType(dependencies, item),
              isWorker: (item) => this.isWorker(item),
              shields: netShields(city),
              short: wantsUnit(dependencies, knowledge, city),
              undefended: wantsDefender(dependencies, knowledge, city),
            });

    if (instead === null) {
      return;
    }

    cityBuild.build(instead.item());

    if (isWonder(instead.item())) {
      this._filling.set(city, instead.item());
    }
  }

  // A city is only asked what to build once it has built something, and other add-ons' strategies may choose first: one
  //  that's short of the defenders it keeps builds them now, whatever it was building. One building a part of a
  //  spaceship, or a Wonder only for want of an improvement once it could have one, chooses again too.
  private reconsider(player: Player): void {
    const dependencies = this.dependencies();

    this._game.cityBuilds
      .entries()
      .filter((cityBuild) => cityBuild.city().player() === player)
      .forEach((cityBuild) => {
        const city = cityBuild.city(),
          item = cityBuild.building()?.item();

        if (city.destroyed() || item === undefined) {
          return;
        }

        const isUnguarded =
            defendersIn(dependencies, city).length < DEFENDERS &&
            wantsDefender(dependencies, this.knowledge(), city) &&
            !(
              Object.prototype.isPrototypeOf.call(Unit, item) &&
              isDefenderType(dependencies, item)
            ),
          isFilling =
            this._filling.get(city) === item &&
            improvementsIn(cityBuild.available()).length > 0;

        if (isUnguarded || isFilling || isPart(item)) {
          this.build(player, cityBuild);
        }
      });
  }

  // Its soldiers and workers away from its city, from before it kept to it or driven out, are woken to come home,
  //  whatever they were left doing: one fortified when there was no way back would never be asked again. One that comes
  //  to no tile it hasn't been on for a while is getting nowhere, blocked or walking to and fro, and is disbanded, as near
  //  as the tiles its city works. Others, such as Missionaries and great people, are their own strategies' to move.
  private callHome(player: Player): void {
    const cities = this._game.cities.getByPlayer(player),
      turn = this._game.turn.value();

    this._game.units
      .getByPlayer(player)
      .filter(
        (unit) =>
          !unit.destroyed() && (isDefender(unit) || unit.hasTrait(Terraforms))
      )
      .forEach((unit) => {
        const tile = unit.tile(),
          known = this._away.get(unit);

        // A worker is left to its work on the city's tiles.
        if (
          cities.some((city) =>
            unit.hasTrait(Terraforms)
              ? city.tiles().includes(tile)
              : city.tile() === tile
          )
        ) {
          this._away.delete(unit);

          return;
        }

        if (known === undefined) {
          this._away.set(unit, { tiles: new Set([tile]), turn });
        } else if (!known.tiles.has(tile)) {
          known.tiles.add(tile);
          known.turn = turn;
        } else if (turn - known.turn >= STRANDED_TURNS) {
          const { disband } = lookupActions(unit.actions(tile));

          if (disband) {
            unit.action(disband);

            return;
          }
        }

        if (!unit.active()) {
          activate(unit);
        }
      });
  }

  // What the survey found beyond its city is nothing to it: with these on the board, its city would build for them.
  private forgetAbroad(player: Player): void {
    const { targets } = this.memoryFor(player);

    [
      targets.citiesToLiberate,
      targets.enemyCitiesToAttack,
      targets.enemyUnitsToAttack,
      targets.goodSitesForCities,
      targets.landTilesToExplore,
      targets.seaTilesToExplore,
    ].forEach((tiles) => tiles.splice(0));
  }

  private async unitTurn(action: PlayerAction<Unit>): Promise<void> {
    const dependencies = this.dependencies(),
      knowledge = this.knowledge(),
      player = action.player(),
      unit = action.value(),
      memory = this.memoryFor(player);

    if (unit.hasTrait(FoundsCities) || unit.hasTrait(Terraforms)) {
      if (
        !this._terrainWork.handles(action) ||
        !(await this._terrainWork.attempt(action))
      ) {
        await idleWorker(
          dependencies,
          player,
          memory,
          knowledge,
          unit,
          unitTurnContextFor(dependencies, action).actions
        );
      }

      return;
    }

    if (this.attackNeighbour(unit)) {
      return;
    }

    const { actions, tile, tileUnits } = unitTurnContextFor(
      dependencies,
      action
    );

    if (
      !garrison(dependencies, unit, tile, tileUnits, actions.fortify, knowledge)
    ) {
      await standDown(
        dependencies,
        player,
        memory,
        knowledge,
        civ1StandDownPolicy,
        unit,
        actions
      );
    }
  }

  // Attacks the enemy next to `unit` it's most sure to beat, if it's much stronger than one: never with a defender its
  //  city would miss, nor a city, which it couldn't keep.
  private attackNeighbour(unit: Unit): boolean {
    const city = this._game.cities.getByTile(unit.tile());

    if (
      city !== null &&
      isDefender(unit) &&
      defendersIn(this.dependencies(), city).length <= DEFENDERS
    ) {
      return false;
    }

    const [best] = unit
      .tile()
      .getNeighbours()
      .filter((tile: Tile) => this._game.cities.getByTile(tile) === null)
      .map((tile: Tile) => ({
        attack: lookupActions(unit.actions(tile)).attack,
        odds: this.oddsAgainst(unit, tile),
      }))
      .filter(({ attack, odds }) => attack !== undefined && odds >= SURE)
      .sort((a, b) => b.odds - a.odds);

    if (best === undefined) {
      return false;
    }

    unit.action(best.attack!);

    return true;
  }

  // How many times stronger `unit` is than the strongest unit on `tile`, or 0 with none there.
  private oddsAgainst(unit: Unit, tile: Tile): number {
    const ratios = this._game.units.getByTile(tile).map((other: Unit) => {
      const [attack, defence] = strength(unit, other, this._game.rules);

      return attack.value() / Math.max(defence.value(), 0.1);
    });

    return ratios.length === 0 ? 0 : Math.min(...ratios);
  }
}

export default StayHome;
