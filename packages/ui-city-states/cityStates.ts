import type {
  ReportedBonus,
  ReportedCityState,
} from '@civ-clone/base-city-state-influence/report';
import type { ShownLine } from '@civ-clone/ui-client/lib/shownLines';
import {
  cityStateTypeName,
  civilizationPlural,
} from '@civ-clone/ui-client/lib/names';
import plainText from '@civ-clone/ui-platform/lib/plainText';
import { t } from 'i18next';

/** What the player asks of a city state from the report. */
export type Order =
  | { name: 'GiveGift'; cityState: string; gold: number; worth: number }
  | { name: 'MakePeace'; cityState: string };

/** A city state's nation, as it opens a line: `Monaco`, `The Aztec Empire`. */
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

const linesFor = (
  cityState: ReportedCityState,
  gold: number,
  order: ((order: Order) => void) | null
): ShownLine[] => {
  const { id, bonuses, gifts, influence, peaceIn, standing, type } = cityState;

  return [
    { kind: 'heading', text: nationOf(cityState.civilization) },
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
      label: t('CityStates.report.influence'),
      value: plainText(`CityStates.report.standing-${standing}`, {
        influence,
      }),
    },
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

/**
 * The City states report: each one the player has met, with its type, how they stand with it, what it gives, and the gifts
 *  they can send it (`gold` is what they have). `order` is null where nothing can be asked of one just now.
 */
export const cityStateLines = (
  cityStates: ReportedCityState[],
  gold: number,
  order: ((order: Order) => void) | null
): ShownLine[] => {
  const [first] = cityStates;

  return first === undefined
    ? [{ kind: 'text', text: t('CityStates.report.none') }]
    : [
        {
          kind: 'text',
          text: plainText('CityStates.report.how', {
            friend: first.friendAt,
            ally: first.allyAt,
          }),
        },
        ...(order === null
          ? [
              {
                kind: 'text',
                text: t('CityStates.report.not-now'),
              } as ShownLine,
            ]
          : []),
        ...cityStates.flatMap((cityState) => linesFor(cityState, gold, order)),
      ];
};
