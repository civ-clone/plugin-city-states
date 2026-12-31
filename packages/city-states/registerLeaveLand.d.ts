import Game from '@civ-clone/core-game/Game';
/**
 * Computer players' military units leave a city state's land in `game` where being there costs them (`LeaveLand`). The
 *  rule's id starts with `prefix`, the glue package's. `priority` is as in `registerStayHome`.
 */
export declare const registerLeaveLand: (
  game: Game,
  prefix: string,
  priority?: number
) => void;
export default registerLeaveLand;
