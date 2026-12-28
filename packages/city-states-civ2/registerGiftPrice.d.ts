import Game from '@civ-clone/core-game/Game';
/**
 * Computer players pay for gifts in `game` as they do for what their cities build (civ2-difficulty's `build-cost`): 150% on
 *  Chieftain down to 80% on Deity, and up to 20% less from turn 200 while a person leads. A person pays what's listed at
 *  every level.
 */
export declare const registerGiftPrice: (game: Game) => void;
export default registerGiftPrice;
