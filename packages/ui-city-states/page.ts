import { Opened, closesWithGame } from '@civ-clone/ui-platform/lib/opened';
import {
  Order,
  cityStateLines,
  cityStateTable,
  nationOf,
  statusOf,
} from './cityStates';
import {
  closeWithView,
  registerReport,
  reports,
} from '@civ-clone/ui-client/lib/reports';
import type { GameScope } from '@civ-clone/ui-platform/lib/registry';
import PluginRequest from '@civ-clone/ui-protocol/Requests/PluginRequest';
import type { ReportedCityState } from '@civ-clone/base-city-state-influence/report';
import type Transport from '@civ-clone/ui-client/Transport';
import noticeLinks from '@civ-clone/ui-client/lib/noticeLinks';
import { playerActions } from '@civ-clone/ui-client/lib/playerActions';
import relationStatuses from '@civ-clone/ui-client/lib/relationStatuses';
import plainText from '@civ-clone/ui-platform/lib/plainText';
import { t } from 'i18next';
import { whileOpen } from '@civ-clone/ui-client/lib/mainMenu';

type Told = {
  // As the worker part sends them with the player.
  cityStates?: ReportedCityState[];
  treasuries?: { yield: { _: string }; value: number }[];
};

const told = (player: unknown): ReportedCityState[] =>
    (player as Told).cityStates ?? [],
  // The one that plays as `civilization`, where the player has met it and it's still there.
  toldOf = (
    player: unknown,
    civilization: unknown
  ): ReportedCityState | undefined =>
    told(player).find((cityState) => cityState.civilization === civilization);

/**
 * `cityState`'s window: how the player stands with it, and what they can do about it. An order from the page is only heard
 *  on the player's own turn, and from nobody watching them: opened again as one wasn't, it takes none (`canOrder`). `from`
 *  is the report it was opened from, which an order makes out of date.
 */
export const openCityState = (
  cityState: ReportedCityState,
  player: unknown,
  transport: Transport,
  from: Opened | null = null,
  canOrder = true
): Opened => {
  const { treasuries = [] } = player as Told,
    gold = treasuries.find(({ yield: { _ } }) => _ === 'Gold')?.value ?? 0,
    order = async (order: Order): Promise<void> => {
      const stillInGame = whileOpen();

      // What they say is about to change, so they make way for the notice of what came of it.
      opened.close();
      from?.close();

      const isHeard = await transport
        .request(new PluginRequest<boolean>('city-states:heard', null))
        .catch(() => false);

      // The game was left meanwhile.
      if (!stillInGame()) {
        return;
      }

      if (isHeard) {
        transport.send('action', order as never);

        return;
      }

      openCityState(cityState, player, transport, null, false);
    },
    opened = reports.current().lines({
      id: 'cityState',
      title: nationOf(cityState.civilization),
      lines: cityStateLines(cityState, gold, canOrder ? order : null),
      transport,
    });

  // As the menu has any report it opens.
  closesWithGame(opened);
  closeWithView(opened);

  return opened;
};

/** The City states report: all the player has met, each of which opens its own window. */
export const cityStatesReport = (
  player: unknown,
  transport: Transport
): Opened => {
  const opened = reports.current().lines({
    id: 'cityStatesReport',
    title: t('CityStates.report.title'),
    lines: cityStateTable(told(player), (cityState) =>
      openCityState(cityState, player, transport, opened)
    ),
    transport,
  });

  return opened;
};

export default (scope: GameScope): void => {
  registerReport(scope, 'cityStatesReport', {
    label: 'CityStates.report.title',
    group: 'reports',
    open: ({ player, transport }) => cityStatesReport(player, transport),
  });
  // In the Intelligence Report, where a treaty would only say there's peace.
  scope.register(
    relationStatuses,
    'cityStates',
    (civilization, { player, transport }) => {
      const cityState = toldOf(player, civilization);

      return cityState === undefined
        ? null
        : {
            ...statusOf(cityState),
            window: {
              label: plainText('CityStates.report.open', {
                nation: nationOf(civilization),
              }),
              open: (from: Opened): void =>
                void openCityState(cityState, player, transport, from),
            },
          };
    }
  );
  // From a notice about one, its window.
  scope.register(
    noticeLinks,
    'cityStates',
    ({ key, data }, { player, transport }) => {
      const cityState = key.startsWith('CityStates.')
        ? toldOf(player, data?.civilization)
        : undefined;

      return cityState === undefined
        ? null
        : {
            label: plainText('CityStates.notice.view', {
              civilization: cityState.civilization,
            }),
            does: (): void => void openCityState(cityState, player, transport),
          };
    }
  );
  // Given from its window, so they're nothing for the panels to list.
  scope.register(playerActions, 'GiveGift', { panel: 'elsewhere' });
  scope.register(playerActions, 'MakePeace', { panel: 'elsewhere' });
};
