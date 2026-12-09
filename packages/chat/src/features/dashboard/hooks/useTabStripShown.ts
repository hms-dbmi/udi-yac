import { useGlobal, useTabs } from '@/app/UDIChatContext';

/** Read-only shows the tab strip only when there is more than one tab to switch between. */
export function useTabStripShown(): boolean {
  const readOnly = useGlobal((s) => s.readOnly);
  const tabCount = useTabs((s) => s.tabs.length);
  return !readOnly || tabCount > 1;
}
