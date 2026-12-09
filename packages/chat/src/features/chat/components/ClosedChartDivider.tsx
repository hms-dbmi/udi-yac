import { X } from 'lucide-react';
import {
  useDashboardStore,
  useDataPackageStore,
  useMemoryBank,
  useMemoryBankStore,
} from '@/app/UDIChatContext';
import { resolveVizTitle, useVizTitleLabels } from '@/features/dashboard';

/**
 * The design's Action Message for a chart the user closed, where in the chat
 * they closed it. Undo puts it back on the dashboard, and the divider goes
 * with its note, as it does when the chart is restored any other way.
 */
export function ClosedChartDivider({ vizKey }: { vizKey: string }) {
  const viz = useMemoryBank((s) => s.closedVisualizations.get(vizKey));
  const titleLabels = useVizTitleLabels();
  const dashboardStore = useDashboardStore();
  const memoryBankStore = useMemoryBankStore();
  const dataPackageStore = useDataPackageStore();
  if (!viz) return null;
  return (
    <div className="udi:flex udi:items-center udi:gap-1 udi:py-1 udi:text-xs udi:text-udi-text-secondary">
      <span aria-hidden className="udi:h-px udi:min-w-4 udi:flex-1 udi:bg-border" />
      <X aria-hidden className="udi:size-4 udi:shrink-0" />
      <span className="udi:min-w-0 udi:truncate">
        You closed {resolveVizTitle(viz, titleLabels)}
      </span>
      <button
        type="button"
        className="udi:shrink-0 udi:font-semibold udi:text-primary udi:outline-none udi:hover:underline udi:focus-visible:underline"
        onClick={() =>
          dashboardStore.getState().restoreFromMemoryBank(vizKey, memoryBankStore, dataPackageStore)
        }
      >
        Undo
      </button>
      <span aria-hidden className="udi:h-px udi:min-w-4 udi:flex-1 udi:bg-border" />
    </div>
  );
}
