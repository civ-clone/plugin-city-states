import { InfluenceNumberName } from '@civ-clone/base-city-state-influence/Rules/InfluenceNumber';

/**
 * The numbers influence works by. Being a friend and an ally, and what war and military units on its land cost, are as
 *  Civilization V has them, as is having no limit to it (`most`).
 */
export const influenceNumbers: Record<
  Exclude<InfluenceNumberName, 'most'>,
  number
> = {
  friend: 30,
  ally: 60,
  drift: 1,
  recovery: 1,
  'gift-window': 10,
  wronged: -60,
  'wronged-others': 10,
  'peace-after': 10,
  'on-land': 12,
  // Just short of what a war costs.
  'on-land-least': -59,
};

/** The gifts of gold a city state takes, and the influence each brings, when it doesn't soon follow another. */
export const gifts: [gold: number, influence: number][] = [
  [75, 10],
  [150, 22],
  [300, 48],
];

/** The gold a city state gives a player as they meet: the first civilization to meet it, and each one after. */
export const welcome = { first: 45, later: 25 };

/** What a gift that soon follows another is worth, as a part of what the last was. */
export const REPEATED_GIFT = 0.5;

/** How many times what a city state gives grows, evenly through the advances: each adds what it started at again. */
export const GROWTH_STEPS = 4;

/** * The most influence a computer player aims for with gifts. There's no limit to influence, but two that both wanted to be its
 *  ally would otherwise outbid each other for ever, leaving anyone who came later no chance.
 */
export const AI_GIFT_MOST = 100;

/** The gold a computer player keeps when it sends a gift. */
export const AI_GIFT_RESERVE = 20;

/** How likely a computer player is to send a gift it could, each turn. */
export const AI_GIFT_CHANCE = 0.25;

/** How far above what a standing needs a computer player means its influence to be: it fades by the turn. */
export const AI_GIFT_MARGIN = 10;
