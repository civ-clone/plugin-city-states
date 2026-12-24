import { InfluenceNumberName } from '@civ-clone/base-city-state-influence/Rules/InfluenceNumber';
/** The numbers influence works by. Being a friend and an ally, and what war and
 *  military units on its land cost, are as Civilization V has them. */
export declare const influenceNumbers: Record<InfluenceNumberName, number>;
/** The gifts of gold a city state takes, and the influence each brings, when it doesn't soon follow another. */
export declare const gifts: [gold: number, influence: number][];
/** The gold a city state gives a player as they meet: the first civilization to meet it, and each one after. */
export declare const welcome: {
  first: number;
  later: number;
};
/** What a gift that soon follows another is worth, as a part of what the last was. */
export declare const REPEATED_GIFT = 0.5;
/** How many times what a city state gives grows, evenly through the advances: each adds what it started at again. */
export declare const GROWTH_STEPS = 4;
/** The gold a computer player keeps when it sends a gift. */
export declare const AI_GIFT_RESERVE = 20;
/** How likely a computer player is to send a gift it could, each turn. */
export declare const AI_GIFT_CHANCE = 0.25;
/** How far above what a standing needs a computer player means its influence to be: it fades by the turn. */
export declare const AI_GIFT_MARGIN = 10;
