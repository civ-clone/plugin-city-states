import { GUARD, insteadOf } from '@civ-clone/city-states/lib/atHome';
import BuildItem from '@civ-clone/core-city-build/BuildItem';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Palace from '@civ-clone/base-city-improvement-palace/Palace';
import Part from '@civ-clone/core-spaceship/Part';
import Unit from '@civ-clone/core-unit/Unit';
import Wonder from '@civ-clone/core-wonder/Wonder';
import { expect } from 'chai';

class Guard extends Unit {}
class Worker extends Unit {}
class Temple extends CityImprovement {}
class Market extends CityImprovement {}
class Hull extends Part {}
class Colossus extends Wonder {}

const offered = (...items: [object, number][]): BuildItem[] =>
    items.map(
      ([item, cost]) =>
        ({
          cost: () => ({ value: () => cost }),
          item: () => item,
        } as unknown as BuildItem)
    ),
  everything = offered(
    [Hull, 1],
    [Colossus, 2],
    [Palace, 3],
    [Guard, 10],
    [Worker, 5],
    [Market, 80],
    [Temple, 40]
  ),
  choice = (
    chosen: object,
    available = everything,
    {
      defenders = GUARD,
      canFound = true,
      shields = 1,
      short = false,
      undefended = false,
    } = {}
  ): object | null =>
    insteadOf(chosen, available, {
      defenders,
      isDefender: (item) => item === Guard,
      isWorker: (item) => item === Worker,
      canFound,
      shields,
      short,
      undefended,
    })?.item() ?? null;

describe('What a city state’s city builds', (): void => {
  it('should be its cheapest improvement rather than a unit more than its guard', (): void => {
    expect(choice(Guard)).to.equal(Temple);
  });

  it('should be a Wonder rather than such a unit when there’s no improvement left', (): void => {
    expect(
      choice(Guard, offered([Guard, 10], [Palace, 3], [Colossus, 200]))
    ).to.equal(Colossus);
    expect(choice(Guard, offered([Guard, 10], [Palace, 3]))).to.equal(null);
  });

  it('should be the unit while the city has too few, or is short of one', (): void => {
    expect(choice(Guard, everything, { defenders: GUARD - 1 })).to.equal(null);
    expect(choice(Guard, everything, { short: true })).to.equal(null);
  });

  it('should be the rule set’s choice of worker, improvement or Wonder', (): void => {
    [Worker, Market, Colossus].forEach((item) =>
      expect(choice(item)).to.equal(null)
    );
  });

  it('should be no unit it couldn’t support, even to keep order, unless it’s short of a defender', (): void => {
    expect(choice(Guard, everything, { defenders: 1, shields: 0 })).to.equal(
      Temple
    );
    expect(
      choice(Guard, everything, { defenders: 2, shields: 0, short: true })
    ).to.equal(Temple);
    expect(
      choice(Guard, everything, {
        defenders: 1,
        shields: 0,
        short: true,
        undefended: true,
      })
    ).to.equal(null);
    expect(choice(Guard, everything, { defenders: 1, shields: 1 })).to.equal(
      null
    );
  });

  it('should be no worker until it has grown past the size it lost one at', (): void => {
    expect(choice(Worker, everything, { canFound: false })).to.equal(Temple);
    // With nothing else to build, a soldier costs it no citizen.
    expect(
      choice(Worker, offered([Worker, 5], [Guard, 10]), { canFound: false })
    ).to.equal(Guard);
    expect(choice(Worker)).to.equal(null);
  });

  it('should never be a part of a spaceship', (): void => {
    expect(choice(Hull)).to.equal(Temple);
    expect(choice(Hull, everything, { short: true })).to.equal(Temple);
    expect(choice(Hull, offered([Hull, 1], [Guard, 10]))).to.equal(Guard);
  });
});
