# plugin-city-states

City states for civ-clone, as a plugin a game can be played with (civ-clone/web-renderer#2299). With it ticked in New Game's
Rules section, a game can have players that hold a single city and never become an empire.

| Package                | What it is                                                                                                                                                                                                                                                                                                                                                                                     |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `city-states`          | The add-on (`civ-clone.addOn: { id: 'city-states' }`): the rules that hold a city state to one city; the eight nations that only ever play as one, with their leaders and their attitudes; and the numbers and types of influence with them. What a rule set's own package registers with its own ids, such as war and peace and what its computer players do, is here too, for each to share. |
| `city-states-civ1`     | With Civilization's rules (`civ1-civilization`, `civ1-diplomacy`): war and peace with a city state, and the computer players who set out to take one; a national theme for each, borrowed from one of Civilization's own (civ-clone/web-renderer#801); and its real place on every Earth map.                                                                                                  |
| `city-states-civ2`     | With Civilization II's rules (`civ2-civilization`, `civ2-diplomacy`): war and peace with a city state, kept out of the audiences, alliances and border incidents of its diplomacy; what gifts cost its computer players; and its real place on Civilization II's Earth.                                                                                                                        |
| `city-states-civ3`     | With Civilization III's rules (`civ3`): war and peace with a city state, which signs no pact, alliance or embargo; and what gifts cost its computer players.                                                                                                                                                                                                                                   |
| `city-states-religion` | With the Religion add-on: a type of city state that gives faith, and the Shared Altars belief.                                                                                                                                                                                                                                                                                                 |
| `ui-city-states`       | The renderer's part: the City states report, a window for each with its gifts, which its city on the map opens and which can show where it is, its status in the Intelligence report, its notices, which lead to its window, the names, and the tradition each one's buildings are built in on the 3D map.                                                                                     |

## The city states

Eight nations of a single city: Monaco, Byblos, Hormuz, Venice, Singapore, Sidon, Ragusa and Vatican City
([base-civilizations](https://github.com/civ-clone/base-civilizations)' `cityStates`). They're in the game's list of city
states ([base-city-state](https://github.com/civ-clone/base-city-state)), not among its civilizations, so an ordinary
player is never one.

Any other civilization in the game can be a city state too (`makeCityState`): the rules' own, and those of the
[More civilizations](https://github.com/civ-clone/plugin-civilizations) add-on when that is ticked as well. Neither add-on
needs the other.

On an Earth map each of the eight starts at its real place, and can't play beside a civilization that starts too close.
With Civilization II's Earth that is as near the place as there is land with room round it.

## Friends and allies

The rules are [base-city-state-influence](https://github.com/civ-clone/base-city-state-influence)'s; the numbers
(`city-states/numbers.ts`) and the types (`city-states/CityStateTypes.ts`) are the add-on's.

- A player meets a city state as soon as they see its city, or a tile inside its borders where the game has them (Culture),
  on a map they're shown as much as with their own units. If it was founded on a tile they already knew, or its borders grew
  over one, they meet it as their next turn starts.
- As they meet, it gives them gold: 45 to the first civilization to meet it, and 25 to each after that. Computer players are
  given it too.
- A city state is at peace with everyone it meets, and never goes to war itself.
- It keeps to its city: its computer player (`city-states/Strategies/StayHome.ts`) guards it and works its land, and
  never explores, settles or builds parts of a spaceship. Its soldiers attack only an enemy beside them that they're much
  stronger than, and come home if they're away, or are disbanded if they can't. Missionaries and great people, with those
  add-ons, are still their own strategies' to move.
- It holds no talks with a leader or a Diplomat. A person can still open them to trade, where the Deals add-on is on.
- Gifts of gold, of 75, 150 or 300, bring 10, 22 or 48 influence, less when one soon follows another. Influence fades by
  1 a turn, and there's no limit to it. With 30 a player is its friend. The one with the most, and at least 60, is its ally. With Civilization's
  rules, computer players pay for gifts as they do for what their cities build: more below King, less on Emperor, and
  less again on Prince and above from AD while a person ranks first. With Civilization II's, it's more below King, less above it,
  and less again above Warlord from turn 200 while a person ranks first.
- Each has a type, picked in New Game or dealt at random, which says what it gives: Science, Gold and Production to its
  friends' capitals, and Luxuries to their largest cities. An ally is given more, and all of it grows with the advances its
  friend knows.
- Going to war with one leaves a player at −60 with it, and costs 10 with every other they have met. It makes peace once
  they've gone 10 turns without attacking it, when they ask.
- With Civilization II's rules, going to war with one costs a person's reputation what breaking any peace does, and a Senate
  has its say. Two civilizations that meet there aren't at war until one declares it, but a city state still makes peace at
  once, so that breaking it is always someone's choice. It has no other dealings: no alliance or ceasefire, no tribute, no
  audiences, no border incidents, and contact with it never lapses. That is civ2-diplomacy's `ConductsDiplomacy`
  rule.
- With Civilization III's rules, a city state takes no side: it signs no mutual protection pact, alliance or embargo, and
  none is signed against one. No city goes over to one by its culture, and its own holds its Palace, so it never goes over
  to anybody. It neither wins the game nor stands or votes in an election, never builds the United Nations, and a fight with one brings in nobody by a
  mutual protection pact. Its great leaders and its guns do their work from home.
  Its computer players pay for gifts by that game's cost factor: twice what's listed on Chieftain, down to two fifths on Sid.
- Its land is open to every unit: walking there never breaks the treaty, though attacking or pillaging does. Each turn a
  player ends with military units there (any that can attack but aircraft, or that carry one) costs them 12 influence,
  however many there are, down to −59. It costs its friends and its ally nothing, nor anyone before they've been told.
  Settlers, Diplomats, Caravans and the like come and go for nothing. Its land is what's inside its borders, where the
  game has them (the Culture add-on), or else the land that its city could work and no one else's could. Computer
  players' military units go round it, and leave it if they're there.
- With the Religion add-on, it founds no pantheon or religion, and doesn't count towards how many the world can have.
  Its city can still follow one. The two add-ons together (`city-states-religion`) add a type that gives faith, and a
  founder belief, Shared Altars: the founder's influence with each city state following the religion fades half as fast.
- Computer players send gifts too, and compete to be allies, though none sends a
  gift once it has 100 influence, or to outdo an ally who has. Aggressive leaders may go to war for a weak one's city.

Another package adds a type by registering it with `cityStateTypes`, or has city states give something else, or on another
occasion, with a `Present` rule: base-city-state-influence's README says how.

## Building and testing

```bash
pnpm install --ignore-scripts
npm test
```

The compiled `.js` files are committed, as web-renderer installs these packages from GitHub.
