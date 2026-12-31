import Game from '@civ-clone/core-game/Game';
/**
 * Computer players pay for gifts in `game` as they do for what their cities build (Civilization III's cost factor, of a
 *  person's 10): twice what's listed on Chieftain, what's listed on Regent, and less at each level above it. A person pays
 *  what's listed at every level.
 */
export declare const registerGiftPrice: (game: Game) => void;
export default registerGiftPrice;
