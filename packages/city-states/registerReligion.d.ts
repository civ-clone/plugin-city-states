import Game from '@civ-clone/core-game/Game';
/**
 * City states found no pantheon and no religion in `game`, and don't count towards how many religions the world can
 *  have. Only the Religion add-on asks: without it, this changes nothing.
 */
export declare const registerReligion: (game: Game) => void;
export default registerReligion;
