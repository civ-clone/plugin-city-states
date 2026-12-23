import CanFoundCity from '@civ-clone/core-city/Rules/CanFoundCity';
import CivilizationRegistry from '@civ-clone/core-civilization/CivilizationRegistry';
import Game from '@civ-clone/core-game/Game';
import { cityStateCivilizations } from '@civ-clone/base-city-state/CityState';
import { cityStates } from '@civ-clone/base-civilizations/roster';
import { expect } from 'chai';
import registerCityStates from '../registerCityStates';

const names = cityStates.map(([CivilizationType]) => CivilizationType);

describe('registerCityStates', (): void => {
  it('should list the eight as city states, and never among the game’s civilizations', (): void => {
    const game = new Game();

    expect(registerCityStates(game)).to.eql(names);
    expect(names).to.have.lengthOf(8);
    expect(game.extension(cityStateCivilizations).entries()).to.eql(names);
    expect(game.civilizations.entries()).to.eql([]);
    expect(game.rules.get(CanFoundCity)).to.have.lengthOf(1);
  });

  it('should give each its attributes, its city’s name, and leaders with their attitudes', (): void => {
    const game = new Game();

    registerCityStates(game);

    cityStates.forEach(([CivilizationType, leaders, , [capital]]) => {
      const attributes = game.attributes
        .getByCivilization(CivilizationType)
        .map((attribute) => attribute.name());

      expect(attributes, CivilizationType.name).to.include.members([
        'people',
        'nation',
        'colors',
        'cityStateOnly',
      ]);
      expect(
        game.cityNames
          .getBy('civilization', CivilizationType)
          .map((cityName) => [cityName.name(), cityName.capital()])
      ).to.eql([[capital, true]]);
      expect(game.leaders.getByCivilization(CivilizationType)).to.eql(leaders);
      leaders.forEach((LeaderType) =>
        expect(
          game.traits.getByLeader(LeaderType),
          LeaderType.name
        ).to.have.lengthOf(3)
      );
    });
  });

  it('should leave one the rules have as a civilization to them', (): void => {
    const game = new Game(),
      [Own] = names;

    game.civilizations.register(Own);

    expect(registerCityStates(game)).to.eql(names.slice(1));
    expect(game.extension(cityStateCivilizations)).to.be.instanceOf(
      CivilizationRegistry
    );
    expect(game.attributes.getByCivilization(Own)).to.eql([]);
  });
});
