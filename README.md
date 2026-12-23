# plugin-city-states

City states for civ-clone, as a plugin a game can be played with (civ-clone/web-renderer#2299). With it ticked in New Game's
Rules section, a game can have players that hold a single city and never become an empire.

| Package            | What it is                                                                                                                                                                                     |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `city-states`      | The add-on (`civ-clone.addOn: { id: 'city-states' }`): the rules that hold a city state to one city, and the eight nations that only ever play as one, with their leaders and their attitudes. |
| `city-states-civ1` | With Civilization's rules (`civ1-civilization`): a national theme for each, borrowed from one of Civilization's own (civ-clone/web-renderer#801), and its real place on every Earth map.       |
| `ui-city-states`   | The renderer's part: the names, and the tradition each one's buildings are built in on the 3D map.                                                                                             |

## The city states

Eight nations of a single city: Monaco, Byblos, Hormuz, Venice, Singapore, Sidon, Ragusa and Vatican City
([base-civilizations](https://github.com/civ-clone/base-civilizations)' `cityStates`). They're in the game's list of city
states ([base-city-state](https://github.com/civ-clone/base-city-state)), not among its civilizations, so an ordinary
player is never one.

Any other civilization in the game can be a city state too (`makeCityState`): the rules' own, and those of the
[More civilizations](https://github.com/civ-clone/plugin-civilizations) add-on when that is ticked as well. Neither add-on
needs the other.

On an Earth map each of the eight starts at its real place, and can't play beside a civilization that starts too close.

## Building and testing

```bash
pnpm install --ignore-scripts
npm test
```

The compiled `.js` files are committed, as web-renderer installs these packages from GitHub.
