import Civilization from '@civ-clone/core-civilization/Civilization';
import CivilizationAllowed, {
  civilizationAllowed,
} from '@civ-clone/core-world-generator/Rules/CivilizationAllowed';
import {
  distanceOn,
  startOn,
  tooClose,
} from '@civ-clone/civ1-earth-generator/registerCivilizationAllowed';
import { instance as attributeRegistryInstance } from '@civ-clone/core-civilization/AttributeRegistry';
import { cityStates } from '@civ-clone/base-civilizations/roster';
import { earthMaps } from '@civ-clone/civ1-earth-generator/EarthMaps';
import earthStartTiles from '../EarthStartTiles';
import { expect } from 'chai';
import { hexEarthMaps } from '@civ-clone/civ1-earth-generator/HexEarthMaps';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { instance as ruleRegistryInstance } from '@civ-clone/core-rule/RuleRegistry';
// As a game loads them: Civilization's own rules, then the add-on, then this glue.
import '@civ-clone/civ1-civilization';
import '@civ-clone/civ1-earth-generator/registerEarthStartTiles';
import '@civ-clone/city-states';
import '../index';

const types = cityStates.map(([CivilizationType]) => CivilizationType),
  maps = [
    ...earthMaps.map(({ width, height, startTiles }) => ({
      map: { topologyId: 'square', generatorId: 'earth', width, height },
      startTiles,
    })),
    ...hexEarthMaps.map(
      ({ generatorId, map: { width, height }, startTiles }) => ({
        map: { topologyId: 'hex-odd-r', generatorId, width, height },
        startTiles,
      })
    ),
  ];

describe('city-states-civ1', (): void => {
  it('has a place on the Earth for each of the eight', (): void =>
    expect(earthStartTiles.map(([Type]) => Type)).to.have.members(types));

  it('has computer players pay for gifts by the difficulty', (): void =>
    expect(
      ruleRegistryInstance.getById('city-states-civ1:gift-price/difficulty')
    ).to.not.be.null);

  it('registers one rule to keep them apart from those too close', (): void =>
    expect(ruleRegistryInstance.get(CivilizationAllowed)).to.have.lengthOf(1));

  maps.forEach(({ map, startTiles }) =>
    it(`gives each city state a start of its own, near no civilization it can play beside, on ${map.topologyId}/${map.generatorId}/${map.width}x${map.height}`, (): void => {
      const taken = new Set<string>(
        startTiles.map(([, { x, y }]) => `${x},${y}`)
      );

      types.forEach((CityStateType) => {
        const start = startOn(CityStateType, map);

        expect(start, CityStateType.name).to.not.be.null;

        const key = `${start!.x},${start!.y}`;

        expect(taken.has(key), CityStateType.name).to.be.false;

        taken.add(key);
        startTiles.forEach(([CivilizationType, other]) => {
          const near = distanceOn(map, start!, other) <= tooClose;

          // Whichever of the two is chosen first.
          expect(
            civilizationAllowed(CityStateType, [CivilizationType], map)
          ).to.equal(!near);
          expect(
            civilizationAllowed(CivilizationType, [CityStateType], map)
          ).to.equal(!near);
        });
      });
    })
  );

  earthMaps.forEach(({ width, height, terrain }) =>
    it(`starts each on land at ${width} x ${height}`, (): void => {
      const rows = terrain.split('\n');

      earthStartTiles.forEach(([CityStateType, startTiles]) => {
        const { x, y } = startTiles[`${width}x${height}`];

        expect('GPRFHT', CityStateType.name).to.include(rows[y][x]);
      });
    })
  );

  it("borrows a Civ1 civilization's national theme for each", (): void =>
    types.forEach((CivilizationType: typeof Civilization) => {
      const themes = attributeRegistryInstance
        .getByCivilization(CivilizationType)
        .filter((attribute) => attribute.name() === 'nationalTheme');

      expect(themes, CivilizationType.name).to.have.lengthOf(1);
      expect(themes[0].value()).to.have.keys('long', 'short');
    }));

  it('has every name the page shows, in ui-city-states', (): void => {
    const en = readFileSync(
      resolve(__dirname, '../../ui-city-states/translations/en.ts'),
      'utf8'
    );

    cityStates.forEach(([{ name }, leaders]) => {
      ['name', 'nation', 'plural'].forEach((key) =>
        expect(en).to.include(`'${name}.${key}':`)
      );
      leaders.forEach((LeaderType) =>
        expect(en).to.include(`'Leader.${LeaderType.name}.name':`)
      );
    });
  });
});
