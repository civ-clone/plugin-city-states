import Attribute from '@civ-clone/core-civilization/Attribute';
import CityName from '@civ-clone/core-civilization/CityName';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Game from '@civ-clone/core-game/Game';
import cityStateAttitudes from './cityStateAttitudes';
import { cityStateCivilizations } from '@civ-clone/base-city-state/CityState';
import { cityStates } from '@civ-clone/base-civilizations/roster';
import { registerCityStates as registerRules } from '@civ-clone/base-city-state/registerCityStates';

/**
 * City states in `game`: what holds one to its single city (base-city-state), and the eight nations that only ever play
 *  as one, with their leaders, attributes and attitudes, and their city's name. They go in the game's list of city
 *  states, not among its civilizations, so none is drawn for an ordinary player. Returns those added.
 *
 * Another civilization may have a city state's name among its own cities' (Rome's Venice): both keep it until the city
 *  state is founded, which takes it.
 */
export const registerCityStates = (game: Game): (typeof Civilization)[] => {
  registerRules(game);

  const registry = game.extension(cityStateCivilizations),
    lacking = cityStates.filter(
      ([CivilizationType]) =>
        !registry.includes(CivilizationType) &&
        !game.civilizations.includes(CivilizationType)
    ),
    leaders = lacking.flatMap(([, leaders]) => leaders);

  registry.register(...lacking.map(([CivilizationType]) => CivilizationType));
  game.leaders.register(...leaders);

  lacking.forEach(([CivilizationType, , attributes, [capital]]) => {
    Object.entries(attributes).forEach(([name, value]) =>
      game.attributes.register(new Attribute(CivilizationType, name, value))
    );
    game.cityNames.register(new CityName(capital, CivilizationType, true));
  });

  cityStateAttitudes
    .filter(([LeaderType]) => leaders.includes(LeaderType))
    .forEach(([LeaderType, ...traits]) =>
      traits.forEach((TraitType) =>
        game.traits.register(new TraitType(LeaderType))
      )
    );

  return lacking.map(([CivilizationType]) => CivilizationType);
};

export default registerCityStates;
