import Game from '@civ-clone/core-game/Game';
/**
 * War and peace with a city state in `game`, by Civilization III's rules (city-states' `registerRelations`). Those have
 *  pacts, alliances and embargoes besides, with the Deals add-on: a city state takes no side, so it signs none, and none
 *  is signed against one, as whoever joined a war on it would break a peace it makes again at once.
 */
export declare const registerRelations: (game: Game) => void;
export default registerRelations;
