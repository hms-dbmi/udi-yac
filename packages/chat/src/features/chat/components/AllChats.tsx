import { Presentation } from 'lucide-react';
import { useStore } from 'zustand';
import { useTabs, useTabsStore, useTracker } from '@/app/UDIChatContext';
import { Button } from '@/components/ui/button';
import type { DashboardTab } from '@/features/dashboard';
import { cn } from '@/lib/utils';

/** The latest thing the user asked in a tab, or `null` before the first question. */
function useLastQuestion(tab: DashboardTab): string | null {
  return useStore(
    tab.conversation,
    (s) => s.messages.findLast((m) => m.role === 'user' && m.content.trim())?.content ?? null,
  );
}

function ChatRow({
  tab,
  active,
  onOpen,
}: {
  tab: DashboardTab;
  active: boolean;
  onOpen: () => void;
}) {
  const question = useLastQuestion(tab);
  return (
    <li>
      <button
        type="button"
        aria-current={active || undefined}
        onClick={onOpen}
        className={cn(
          'udi:flex udi:w-full udi:flex-col udi:gap-1 udi:rounded-sm udi:p-1 udi:text-left udi:outline-none udi:hover:bg-udi-surface-hover udi:focus-visible:shadow-udi-focus',
          active && 'udi:bg-udi-highlight-pale',
        )}
      >
        <span className="udi:truncate udi:text-xs udi:font-medium">{tab.name}</span>
        <span
          className={cn(
            'udi:line-clamp-2 udi:text-sm udi:leading-4',
            question ? 'udi:text-udi-text-secondary' : 'udi:text-muted-foreground udi:italic',
          )}
        >
          {question ?? 'No questions yet'}
        </span>
      </button>
    </li>
  );
}

/**
 * Every chat open in this session. A chat and its dashboard are one tab, so
 * this lists the tabs: choosing one switches to it and returns to its chat;
 * New Dashboard opens a blank one.
 */
export function AllChats({ onClose }: { onClose: () => void }) {
  const tabsStore = useTabsStore();
  const tabs = useTabs((s) => s.tabs);
  const activeTabId = useTabs((s) => s.activeTabId);
  const trackEvent = useTracker();

  return (
    <div className="udi:flex udi:min-h-0 udi:flex-1 udi:flex-col udi:gap-4 udi:py-2">
      <div className="udi:flex udi:items-center udi:justify-between udi:gap-2 udi:pr-2 udi:pl-6">
        <h2 className="udi:text-sm udi:font-medium">All Chats</h2>
        <Button
          size="sm"
          className="udi:text-sm"
          onClick={() => {
            tabsStore.getState().addTab();
            trackEvent('tab_opened', { forked: false });
            onClose();
          }}
        >
          <Presentation />
          New Dashboard
        </Button>
      </div>
      <ul className="udi:flex udi:min-h-0 udi:flex-col udi:gap-2 udi:overflow-y-auto udi:px-4">
        {tabs.map((tab) => (
          <ChatRow
            key={tab.id}
            tab={tab}
            active={tab.id === activeTabId}
            onOpen={() => {
              tabsStore.getState().setActiveTab(tab.id);
              onClose();
            }}
          />
        ))}
      </ul>
    </div>
  );
}
