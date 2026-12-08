import { ArrowRight } from 'lucide-react';
import { useTabs, useTabsStore } from '@/app/UDIChatContext';
import { Button } from '@/components/ui/button';

/**
 * Where a reply that opened a tab went. In the tab it was asked from, `tabId`
 * names the new tab and the button switches to it; in the new tab itself, or
 * once that tab is closed, it is a plain note.
 */
export function OpenTabNotice({ title, tabId }: { title: string; tabId?: string }) {
  const tabsStore = useTabsStore();
  const target = useTabs((s) => (tabId ? s.getTab(tabId) : undefined));
  const here = useTabs((s) => s.activeTabId === tabId);
  return (
    <div className="udi:flex udi:items-center udi:gap-2 udi:text-sm udi:text-muted-foreground">
      <span>
        Opened in tab{' '}
        <span className="udi:font-medium udi:text-foreground">{target?.name ?? title}</span>
      </span>
      {target && !here && (
        <Button
          variant="outline"
          size="xs"
          onClick={() => tabsStore.getState().setActiveTab(target.id)}
        >
          Go to tab <ArrowRight />
        </Button>
      )}
    </div>
  );
}
