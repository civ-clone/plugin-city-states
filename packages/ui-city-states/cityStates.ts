import type {
  ReportedBonus,
  ReportedCityState,
} from '@civ-clone/base-city-state-influence/report';
import type { ShownLine, Tone } from '@civ-clone/ui-client/lib/shownLines';
import {
  cityStateTypeName,
  civilizationPlural,
} from '@civ-clone/ui-client/lib/names';
import plainText from '@civ-clone/ui-platform/lib/plainText';
import { t } from 'i18next';

/** What the player asks of a city state from its window. */
export type Order =
  | { name: 'GiveGift'; cityState: string; gold: number; worth: number }
  | { name: 'MakePeace'; cityState: string };

/** A city state's nation, as a title or in a table: `Monaco`, `The Aztec Empire`. */
export const nationOf = (civilization: string): string => {
  const nation = t(`${civilization}.nation`, {
    defaultValue: civilization,
    ns: 'civilization',
  });

  return nation.charAt(0).toUpperCase() + nation.slice(1);
};

const bonusWords = ({
    amount,
    cities,
  }: ReportedBonus['friend' | 'ally']): string =>
    cities === null
      ? plainText('CityStates.report.in-capital', { amount })
      : plainText('CityStates.report.in-largest', { amount, count: cities }),
  allyWords = ({ ally }: ReportedCityState): string =>
    ally === null
      ? t('CityStates.report.no-ally')
      : ally.own
      ? t('CityStates.report.ally-us')
      : ally.civilization === null
      ? t('CityStates.report.ally-unmet')
      : civilizationPlural(ally.civilization);

/**
 * How the player stands with a city state, in a word or two: whether that's good or bad news, and where it comes among the
 *  treaties (`RelationStatus`).
 */
export const statusOf = ({
  influence,
  peaceIn,
  standing,
}: Pick<ReportedCityState, 'influence' | 'peaceIn' | 'standing'>): {
  text: string;
  tone: Tone | null;
  rank: number;
} => {
  const [name, tone, rank]: [string, Tone | null, number] =
    peaceIn !== null
      ? ['war', 'negative', 0]
      : standing === 'ally'
      ? ['ally', 'positive', 4]
      : standing === 'friend'
      ? ['friend', 'positive', 3.5]
      : influence < 0
      ? ['angry', 'negative', 2.5]
      : ['none', null, 3];

  return { text: t(`CityStates.report.status-${name}`), tone, rank };
};

// What it is to have military units on its land.
const landWords = ({
  landCost,
  onLand,
  peaceIn,
  standing,
}: ReportedCityState): string | null =>
  peaceIn !== null
    ? null
    : landCost > 0
    ? plainText(`CityStates.report.land-${onLand ? 'now' : 'costs'}`, {
        cost: landCost,
      })
    : standing !== 'none'
    ? t('CityStates.report.land-free')
    : null;

// How much influence they have, and what the next turn changes, as the city screen's meters say it: `42 (-1 / turn)`.
const influenceWords = ({ change, influence }: ReportedCityState): string =>
  plainText(`CityStates.report.amount${change === 0 ? '' : '-changing'}`, {
    change,
    influence,
  });

/** What a full bar stands for, or more where they have more, where there's no limit to influence. */
export const FULL_BAR = 100;

/**
 * A city state's window: how the player stands with it, what it gives, and the gifts they can send it (`gold` is what they
 *  have). `order` is null where nothing can be asked of it just now.
 */
export const cityStateLines = (
  cityState: ReportedCityState,
  gold: number,
  order: ((order: Order) => void) | null
): ShownLine[] => {
  const {
      allyAt,
      bonuses,
      friendAt,
      gifts,
      id,
      influence,
      most,
      peaceIn,
      type,
    } = cityState,
    { text: status, tone } = statusOf(cityState),
    land = landWords(cityState);

  return [
    ...(order === null
      ? [
          {
            kind: 'text',
            text: t('CityStates.report.not-now'),
          } as ShownLine,
        ]
      : []),
    {
      kind: 'fact',
      label: t('CityStates.report.status'),
      value: status,
      tone,
    },
    {
      kind: 'meter',
      label: t('CityStates.report.influence'),
      value: influenceWords(cityState),
      amount: influence,
      most: most ?? Math.max(FULL_BAR, influence),
      marks: [friendAt, allyAt],
      tone,
    },
    {
      kind: 'text',
      text: plainText('CityStates.report.how', {
        friend: friendAt,
        ally: allyAt,
      }),
    },
    ...(type === null
      ? []
      : [
          {
            kind: 'fact',
            label: t('CityStates.report.type'),
            value: cityStateTypeName(type),
          } as ShownLine,
        ]),
    {
      kind: 'fact',
      label: t('CityStates.report.ally'),
      value: allyWords(cityState),
    },
    ...bonuses.flatMap((bonus) =>
      (['friend', 'ally'] as const).map(
        (at): ShownLine => ({
          kind: 'fact',
          label: t(`CityStates.report.gives-${at}`),
          value: bonusWords(bonus[at]),
          picture: { yield: bonus.yield },
        })
      )
    ),
    ...(land === null ? [] : [{ kind: 'text', text: land } as ShownLine]),
    ...(peaceIn === null
      ? []
      : [
          {
            kind: 'text',
            text:
              peaceIn === 0
                ? t('CityStates.report.peace-now')
                : plainText('CityStates.report.peace-in', { count: peaceIn }),
          } as ShownLine,
        ]),
    ...(order === null
      ? []
      : [
          ...(peaceIn === 0
            ? [
                {
                  kind: 'command',
                  label: t('CityStates.report.make-peace'),
                  run: () => order({ name: 'MakePeace', cityState: id }),
                } as ShownLine,
              ]
            : []),
          ...gifts.map(
            ({ gold: given, worth }): ShownLine => ({
              kind: 'command',
              label: plainText('CityStates.report.give', {
                gold: given,
                influence: worth,
              }),
              disabled: given > gold,
              run: () =>
                order({ name: 'GiveGift', cityState: id, gold: given, worth }),
            })
          ),
        ]),
  ];
};

/** The City states report: each one the player has met, a row that opens its window (`open`). */
export const cityStateTable = (
  cityStates: ReportedCityState[],
  open: (cityState: ReportedCityState) => void
): ShownLine[] =>
  cityStates.length === 0
    ? [{ kind: 'text', text: t('CityStates.report.none') }]
    : [
        { kind: 'text', text: t('CityStates.report.choose') },
        {
          kind: 'table',
          label: t('CityStates.report.title'),
          columns: ['name', 'type', 'status', 'influence', 'ally'].map(
            (column) => t(`CityStates.report.${column}`)
          ),
          rows: cityStates.map((cityState) => {
            const { text, tone } = statusOf(cityState);

            return {
              cells: [
                nationOf(cityState.civilization),
                cityState.type === null
                  ? null
                  : cityStateTypeName(cityState.type),
                [{ text, tone }],
                cityState.influence,
                allyWords(cityState),
              ],
              open: () => open(cityState),
            };
          }),
        },
      ];
