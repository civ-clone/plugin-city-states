import {
  EarthStartTileRegistry,
  instance as earthStartTileRegistryInstance,
} from '@civ-clone/civ1-earth-generator/EarthStartTileRegistry';
import EarthStartTile from '@civ-clone/civ1-earth-generator/EarthStartTile';
import Civilization from '@civ-clone/core-civilization/Civilization';
import added from '@civ-clone/city-states/added';
import earthStartTiles from './EarthStartTiles';

/** The Earth start tiles of `civilizations`, the city states the game didn't have. */
export const registerEarthStartTiles: (
  earthStartTileRegistry?: EarthStartTileRegistry,
  civilizations?: (typeof Civilization)[]
) => void = (
  earthStartTileRegistry: EarthStartTileRegistry = earthStartTileRegistryInstance,
  civilizations: (typeof Civilization)[] = added
): void =>
  earthStartTileRegistry.register(
    ...earthStartTiles
      .filter(([CivilizationType]) => civilizations.includes(CivilizationType))
      .map(
        ([CivilizationType, startTiles]) =>
          new EarthStartTile(CivilizationType, startTiles)
      )
  );

export default registerEarthStartTiles;
