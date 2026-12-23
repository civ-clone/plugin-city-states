import {
  defendersIn,
  isDefender,
} from '@civ-clone/simple-ai-client/lib/City/defence';
import AIStrategy from '@civ-clone/base-strategy-ai/Strategies/lib/AIStrategy';
import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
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
import buildItemInCity, {
  ProductionPolicy,
  defaultProductionPolicy,
} from '@civ-clone/simple-ai-client/lib/Civ1/buildItemInCity';
import civ1Knowledge from '@civ-clone/simple-ai-client/lib/Civ1/knowledge';
import civ1StandDownPolicy from '@civ-clone/simple-ai-client/lib/Civ1/standDown';
import { civ1TerrainPolicy } from '@civ-clone/simple-ai-client/lib/Civ1/terrain';
import { dependenciesFor } from '@civ-clone/base-strategy-ai/lib/Dependencies';
import garrison from '@civ-clone/simple-ai-client/lib/Unit/garrison';
import { hasTrait } from '@civ-clone/core-unit/traits';
import idleWorker from '@civ-clone/simple-ai-client/lib/Unit/idleWorker';
import { isCityState } from '@civ-clone/base-city-state/cityStateOf';
import isUnitAction from '@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction';
import { lookupActions } from '@civ-clone/base-strategy-ai/lib/actionLookup';
import standDown from '@civ-clone/simple-ai-client/lib/Unit/standDown';
import strength from '@civ-clone/core-unit/strength';
import { travelToPathEnd } from '@civ-clone/simple-ai-client/lib/Unit/moveUnit';
import unitTurnContextFor from '@civ-clone/base-strategy-ai/Strategies/lib/unitTurnContextFor';

/** How many units a city state has to guard it before its city builds something else rather than one more. */
export const GUARD = 4;

/** The fewest defenders it builds before anything else: all it has is one city. */
export const DEFENDERS = 2;

/** Civilization's judgement, but for how well it guards its city. */
export const cityStateKnowledge: Knowledge = {
  ...civ1Knowledge,
  defendersWanted: (dependencies, city) =>
    Math.max(DEFENDERS, civ1Knowledge.defendersWanted(dependencies, city)),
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
 *  to them that they're stronger than, and come home if they're away; its Settlers work the land around it; and it builds
 *  for itself, never to explore, to settle, to go to war elsewhere or for the space race.
 *
 * It takes these choices from the rule set's own strategies, and leaves it the rest: research, government, taxes and
 *  keeping order.
 */
export class StayHome extends AIStrategy {
  private _game: Game;
  private _terrainWork: TerrainWork;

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

      return true;
    }

    if (isUnitAction(action)) {
      await this.unitTurn(action);

      return true;
    }

    this.build(action.player(), action.value() as CityBuild);

    return true;
  }

  // With nothing its city needs, the rule set's choice is one more unit. Once the city has its guard, that's the cheapest
  //  thing it could have in it instead, if there's anything.
  private build(player: Player, cityBuild: CityBuild): void {
    const isUnit = (item: object): boolean =>
        Object.prototype.isPrototypeOf.call(Unit, item),
      isWorker = (item: object): boolean =>
        [FoundsCities, Terraforms].some((TraitType) =>
          hasTrait(item as typeof Unit, TraitType, this.ruleRegistry())
        );

    buildItemInCity(
      this.dependencies(),
      player,
      this.memoryFor(player).targets,
      cityBuild.city(),
      cityStatePolicy,
      this.knowledge()
    );

    const chosen = cityBuild.building()?.item();

    if (
      chosen === undefined ||
      !isUnit(chosen) ||
      isWorker(chosen) ||
      this._game.units.getByPlayer(player).filter(isDefender).length < GUARD
    ) {
      return;
    }

    const [instead] = cityBuild
      .available()
      .filter((buildItem) => !isUnit(buildItem.item()))
      .sort((a, b) => a.cost().value() - b.cost().value());

    if (instead !== undefined) {
      cityBuild.build(instead.item());
    }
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

  // Attacks the enemy next to `unit` it's most sure to beat, if there's one weaker than it: never with the last unit that
  //  could defend the city it's in.
  private attackNeighbour(unit: Unit): boolean {
    const city = this._game.cities.getByTile(unit.tile());

    if (
      city !== null &&
      isDefender(unit) &&
      defendersIn(this.dependencies(), city).length < 2
    ) {
      return false;
    }

    const [best] = unit
      .tile()
      .getNeighbours()
      .map((tile: Tile) => ({
        attack: lookupActions(unit.actions(tile)).attack,
        odds: this.oddsAgainst(unit, tile),
      }))
      .filter(({ attack, odds }) => attack !== undefined && odds > 1)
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
