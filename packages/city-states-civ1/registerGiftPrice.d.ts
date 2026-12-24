import Game from '@civ-clone/core-game/Game';
/**
 * Computer players pay for gifts in `game` as they do for what their cities build: 160% on Chieftain down to 80% on
 *  Emperor, and less on Prince and above from AD while a human leads. A human pays what's listed at every level.
 */
export declare const registerGiftPrice: (game: Game) => void;
export default registerGiftPrice;
