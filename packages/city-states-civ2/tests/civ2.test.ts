// As a game loads them: Civilization II's own rules, then the add-on, then this glue.
import '@civ-clone/civ2-civilization';
import '@civ-clone/city-states';
import '../index';
import { cityStates } from '@civ-clone/base-civilizations/roster';
import { civilizationAllowed } from '@civ-clone/core-world-generator/Rules/CivilizationAllowed';
import { createTopology } from '@civ-clone/core-world/topologies';
import { earthMaps } from '@civ-clone/civ2-earth-generator/EarthMaps';
import { expect } from 'chai';
import { instance as ruleRegistryInstance } from '@civ-clone/core-rule/RuleRegistry';
import { startsOn } from '@civ-clone/civ2-earth-generator/startTiles';
import { tooClose } from '@civ-clone/civ2-earth-generator/registerCivilizationAllowed';

const types = cityStates.map(([CivilizationType]) => CivilizationType);

describe('city-states-civ2', (): void => {
  it('has what the rules need of a city state', (): void =>
    [
      'gift-price/difficulty',
      'player/conducts-diplomacy/not-city-states',
      'interaction/created/peace-on-meeting',
      'unit/may-enter-land/city-state',
      'strategy/priority/stay-home',
      'strategy/priority/leave-land',
    ].forEach(
      (id) =>
        expect(ruleRegistryInstance.getById(`city-states-civ2:${id}`), id).to
          .not.be.null
    ));

  earthMaps.forEach((map) => {
    const { height, width } = map;

    it(`gives each of the eight a start of its own on land at ${width} x ${height}, and has it play beside no civilization too close`, (): void => {
      const starts = startsOn(map),
        topology = createTopology('staggered-iso', width, height),
        on = {
          topologyId: 'staggered-iso',
          generatorId: 'earth',
          width,
          height,
        };

      expect(
        new Set([...starts.values()].map(({ x, y }) => `${x},${y}`)).size
      ).to.equal(starts.size);

      types.forEach((CityStateType) => {
        const start = starts.get(CityStateType)!;

        expect(start, CityStateType.name).to.not.be.undefined;

        starts.forEach((other, CivilizationType) => {
          if (CivilizationType === CityStateType) {
            return;
          }

          const far =
            topology.steps(start.x, start.y, other.x, other.y) > tooClose;

          // Whichever of the two is chosen first.
          expect(
            civilizationAllowed(CityStateType, [CivilizationType], on)
          ).to.equal(far);
          expect(
            civilizationAllowed(CivilizationType, [CityStateType], on)
          ).to.equal(far);
        });
      });
    });
  });
});
