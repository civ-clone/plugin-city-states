import {
  GROWTH_STEPS,
  REPEATED_GIFT,
  gifts,
  influenceNumbers,
  welcome,
} from './numbers';
import {
  GoldCityState,
  LuxuriesCityState,
  ProductionCityState,
  ScienceCityState,
} from './CityStateTypes';
import {
  Occasion,
  goldPresent,
  metEarlier,
} from '@civ-clone/base-city-state-influence/presents';
import InfluenceNumber, {
  InfluenceNumberName,
} from '@civ-clone/base-city-state-influence/Rules/InfluenceNumber';
import BonusGrowth from '@civ-clone/base-city-state-influence/Rules/BonusGrowth';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import GiftWorth from '@civ-clone/base-city-state-influence/Rules/GiftWorth';
import GiftsOffered from '@civ-clone/base-city-state-influence/Rules/GiftsOffered';
import Gold from '@civ-clone/base-city-yield-gold/Gold';
import Luxuries from '@civ-clone/base-city-yield-luxuries/Luxuries';
import Player from '@civ-clone/core-player/Player';
import Present from '@civ-clone/base-city-state-influence/Rules/Present';
import Production from '@civ-clone/base-terrain-yield-production/Production';
import Research from '@civ-clone/base-city-yield-research/Research';
import { cityStateTypes } from '@civ-clone/base-city-state-influence/CityStateType';
import { registerCityStateInfluence } from '@civ-clone/base-city-state-influence/registerCityStateInfluence';
import { yieldBonus } from '@civ-clone/base-city-state-influence/bonuses';

/** The types the add-on has of its own. */
export const ownTypes = [
  ScienceCityState,
  GoldCityState,
  ProductionCityState,
  LuxuriesCityState,
];

/**
 * City states' friends and allies in `game` (base-city-state-influence), with the add-on's numbers, the gold each gives as
 *  a player meets it (`welcome`), and the add-on's types: Science,
 *  Gold and Production in the capital, and Luxuries, one happier citizen, in the largest cities.
 */
export const registerInfluence = (game: Game): void => {
  const capital = { kind: 'capital' } as const;

  registerCityStateInfluence(game);

  game.classes.register(...ownTypes);
  game.extension(cityStateTypes).register(...ownTypes);

  game.rules.register(
    ...(
      Object.entries(influenceNumbers) as [InfluenceNumberName, number][]
    ).map(
      ([name, value]) =>
        new InfluenceNumber(
          `city-states:influence/${name}`,
          new Criterion(
            (asked: InfluenceNumberName): boolean => asked === name
          ),
          new Effect((): number => value)
        )
    ),
    new GiftsOffered(
      'city-states:gifts-offered',
      new Effect((): number[] => gifts.map(([gold]) => gold))
    ),
    new GiftWorth(
      'city-states:gift-worth',
      new Effect(
        (gold: number, lately: number): number =>
          (gifts.find(([offered]) => offered === gold)?.[1] ?? 0) *
          REPEATED_GIFT ** lately
      )
    ),
    new Present(
      'city-states:present/welcome',
      new Criterion((occasion: Occasion): boolean => occasion === 'met'),
      new Effect((_: Occasion, player: Player, cityState: Player) =>
        goldPresent(
          game,
          player,
          metEarlier(game, player, cityState) === 0
            ? welcome.first
            : welcome.later
        )
      )
    ),
    new BonusGrowth(
      'city-states:bonus-growth',
      new Effect((player: Player): number => {
        const [research] = game.playerResearch.getBy('player', player),
          all = game.advances.length;

        return research === undefined || all === 0
          ? 0
          : Math.min(
              GROWTH_STEPS,
              Math.floor((GROWTH_STEPS * research.complete().length) / all)
            );
      })
    ),
    ...yieldBonus(game, ScienceCityState, Research, {
      friend: 2,
      ally: 5,
      cities: capital,
    }),
    ...yieldBonus(game, GoldCityState, Gold, {
      friend: 2,
      ally: 5,
      cities: capital,
    }),
    ...yieldBonus(game, ProductionCityState, Production, {
      friend: 2,
      ally: 4,
      cities: capital,
    }),
    ...yieldBonus(game, LuxuriesCityState, Luxuries, {
      friend: 2,
      ally: 2,
      cities: { kind: 'largest', friend: 2, ally: 4 },
    })
  );
};

export default registerInfluence;
