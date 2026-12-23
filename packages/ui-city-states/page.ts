import { Opened, closesWithGame } from '@civ-clone/ui-platform/lib/opened';
import { Order, cityStateLines } from './cityStates';
import {
  closeWithView,
  registerReport,
  reports,
} from '@civ-clone/ui-client/lib/reports';
import type { GameScope } from '@civ-clone/ui-platform/lib/registry';
import PluginRequest from '@civ-clone/ui-protocol/Requests/PluginRequest';
import type { ReportedCityState } from '@civ-clone/base-city-state-influence/report';
import type Transport from '@civ-clone/ui-client/Transport';
import { playerActions } from '@civ-clone/ui-client/lib/playerActions';
import { t } from 'i18next';
import { whileOpen } from '@civ-clone/ui-client/lib/mainMenu';

type Told = {
  // As the worker part sends them with the player.
  cityStates?: ReportedCityState[];
  treasuries?: { yield: { _: string }; value: number }[];
};

/** The City states report. An order from the page is only heard on the player's own turn, and from nobody watching them. */
export const cityStatesReport = (
  player: unknown,
  transport: Transport,
  canOrder = true
): Opened => {
  const { cityStates = [], treasuries = [] } = player as Told,
    gold = treasuries.find(({ yield: { _ } }) => _ === 'Gold')?.value ?? 0,
    opened = reports.current().lines({
      id: 'cityStatesReport',
      title: t('CityStates.report.title'),
      lines: cityStateLines(
        cityStates,
        gold,
        canOrder
          ? async (order: Order) => {
              const stillInGame = whileOpen();

              // What it says is about to change, so it makes way for the notice of what came of it.
              opened.close();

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

              const refused = cityStatesReport(player, transport, false);

              // As the menu has any report it opens.
              closesWithGame(refused);
              closeWithView(refused);
            }
          : null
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
  // Given from the report, so they're nothing for the panels to list.
  scope.register(playerActions, 'GiveGift', { panel: 'elsewhere' });
  scope.register(playerActions, 'MakePeace', { panel: 'elsewhere' });
};
