import {
  allyOf,
  atPeaceWith,
  haveMet,
  makePeace,
  seeksInfluence,
  standingCityStates,
  standingWith,
  turnsToPeace,
} from '@civ-clone/base-city-state-influence/standing';
import {
  atPeace,
  mood,
  power,
  republican,
} from '@civ-clone/civ1-diplomacy/lib/standing';
import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
import { cityStates } from '@civ-clone/base-city-state/CityState';
import { declareWar } from '@civ-clone/civ1-diplomacy/lib/declareWar';
import { dependenciesOf } from '@civ-clone/civ1-diplomacy/registerRules';
import { wouldGoToWar } from '@civ-clone/civ1-diplomacy/lib/wouldGoToWar';

/** How likely an aggressive leader is to go to war with a city state it could take, each turn. */
export const AI_WAR_CHANCE = 0.05;

/**
 * City states hold no talks, in which Civilization's computer players decide on war and peace, so they decide here,
 *  before their turns.
 *
 * An aggressive leader goes to war now and then with a city state on land it has a city on, when Civilization's own test
 *  says it would win (`wouldGoToWar`): not one it's on good terms with, nor one whose ally it's at peace with, nor under a
 *  Senate. Any other takes the peace a city state offers once they've stopped fighting; so does an aggressive one that
 *  wouldn't go to war with it now.
 */
export class TakeCityState extends Strategy {
  private _game: Game;

  constructor(game: Game) {
    super(game.rules);

    this._game = game;
  }

  handles(action: PlayerAction): boolean {
    return (
      action instanceof BeforeTurn &&
      this._game.extension(cityStates).length > 0 &&
      seeksInfluence(this._game, action.player())
    );
  }

  attempt(action: PlayerAction): boolean {
    const game = this._game,
      player = action.player(),
      met = standingCityStates(game).filter((cityState) =>
        haveMet(game, player, cityState)
      ),
      atWar = met.filter(
        (cityState) => turnsToPeace(game, player, cityState) === 0
      );

    atWar
      .filter((cityState) => !this.wouldTake(player, cityState))
      .forEach((cityState) => makePeace(game, player, cityState));

    const target = met.find(
      (cityState) =>
        atPeaceWith(game, player, cityState) &&
        this.mayTake(player, cityState) &&
        game.rng() < AI_WAR_CHANCE &&
        this.wouldTake(player, cityState)
    );

    if (target !== undefined) {
      declareWar(dependenciesOf(game), player, target);
    }

    return target !== undefined || atWar.length > 0;
  }

  // What is quick to ask, and must hold for it to go to war with `cityState` at all.
  private mayTake(player: Player, cityState: Player): boolean {
    const game = this._game,
      dependencies = dependenciesOf(game),
      ally = allyOf(game, cityState);

    return (
      mood(dependencies, player) > 0 &&
      !republican(dependencies, player) &&
      // `wouldGoToWar` has it fight where it has no units at all.
      power(dependencies, player) > power(dependencies, cityState) * 2 &&
      standingWith(game, player, cityState) === 'none' &&
      (ally === null || !atPeace(dependencies, player, ally)) &&
      this.sharesLand(player, cityState)
    );
  }

  private wouldTake(player: Player, cityState: Player): boolean {
    return (
      this.mayTake(player, cityState) &&
      wouldGoToWar(dependenciesOf(this._game), player, cityState)
    );
  }

  private sharesLand(player: Player, cityState: Player): boolean {
    const { cities, landMasses } = this._game;

    return cities.getByPlayer(cityState).some((city) => {
      const land = landMasses.getByTile(city.tile());

      return (
        land !== null &&
        cities.getByPlayer(player).some((own) => land.hasTile(own.tile()))
      );
    });
  }
}

export default TakeCityState;
