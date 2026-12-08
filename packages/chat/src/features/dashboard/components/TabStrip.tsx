import { useState, type KeyboardEvent } from 'react';
import { Copy, Plus, Presentation, X } from 'lucide-react';
import { useGlobal, useTabs, useTabsStore, useTracker } from '@/app/UDIChatContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { GridSettingsButton } from './GridSettingsButton';
import { ShareMenu } from './ShareMenu';
import { useTabStripShown } from '../hooks/useTabStripShown';

/** Shape shared by the tabs, "+" and the controls: the design's rounded tab top. */
const TAB = 'udi:flex udi:shrink-0 udi:items-center udi:rounded-t-3xl udi:px-3 udi:py-2';

/**
 * The dashboard's tabs, sitting on the dashboard panel like folder tabs: the
 * active one shares the panel's fill and edge. Each tab is a session of its
 * own: its conversation, charts and filters. "+" opens a blank one; Duplicate
 * forks the active tab, conversation and filters included. Double-click a tab
 * to rename it. On the right, the display settings and the Share menu.
 *
 * In read-only, tabs can be switched but not changed, and the strip shows
 * only when there is more than one tab to switch between.
 */
export function TabStrip() {
  const tabsStore = useTabsStore();
  const tabs = useTabs((s) => s.tabs);
  const activeTabId = useTabs((s) => s.activeTabId);
  const readOnly = useGlobal((s) => s.readOnly);
  const shown = useTabStripShown();
  const trackEvent = useTracker();
  const [editing, setEditing] = useState<string | null>(null);

  if (!shown) return null;
  const { addTab, closeTab, renameTab, setActiveTab } = tabsStore.getState();

  // Arrow keys move between tabs, as in any tablist.
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = tabs[(index + step + tabs.length) % tabs.length];
    setActiveTab(next.id);
    event.currentTarget.parentElement?.parentElement
      ?.querySelector<HTMLButtonElement>(`[data-tab-id="${CSS.escape(next.id)}"]`)
      ?.focus();
  };

  return (
    <div className="udi:flex udi:items-end udi:justify-between udi:gap-2">
      <div className="udi:flex udi:min-w-0 udi:items-end">
        <div
          role="tablist"
          aria-label="Dashboard tabs"
          className="udi:flex udi:min-w-0 udi:items-end udi:overflow-x-auto"
        >
          {tabs.map((tab, index) => {
            const active = tab.id === activeTabId;
            return (
              <div
                key={tab.id}
                className={cn(
                  TAB,
                  'udi:gap-2 udi:border-2 udi:border-b-0 udi:text-sm udi:font-medium',
                  active
                    ? 'udi:border-secondary udi:bg-muted udi:text-foreground'
                    : 'udi:border-transparent udi:text-udi-text-secondary udi:hover:bg-muted/60',
                )}
              >
                <Presentation
                  aria-hidden
                  className={cn('udi:size-5 udi:shrink-0', active && 'udi:text-primary')}
                />
                {editing === tab.id ? (
                  <Input
                    autoFocus
                    aria-label="Tab name"
                    defaultValue={tab.name}
                    className="udi:h-6 udi:w-40"
                    onBlur={(e) => {
                      renameTab(tab.id, e.currentTarget.value);
                      setEditing(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') e.currentTarget.blur();
                      if (e.key === 'Escape') setEditing(null);
                    }}
                  />
                ) : (
                  <button
                    type="button"
                    role="tab"
                    data-tab-id={tab.id}
                    aria-selected={active}
                    tabIndex={active ? 0 : -1}
                    title={readOnly ? tab.name : `${tab.name} — double-click to rename`}
                    className="udi:max-w-48 udi:truncate udi:outline-none udi:focus-visible:underline"
                    onClick={() => setActiveTab(tab.id)}
                    onDoubleClick={() => !readOnly && setEditing(tab.id)}
                    onKeyDown={(e) => onKeyDown(e, index)}
                  >
                    {tab.name}
                  </button>
                )}
                {!readOnly && tabs.length > 1 && (
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`Close ${tab.name}`}
                    className="udi:-my-1 udi:text-udi-text-secondary"
                    onClick={() => {
                      closeTab(tab.id);
                      trackEvent('tab_closed', {});
                    }}
                  >
                    <X />
                  </Button>
                )}
              </div>
            );
          })}
        </div>
        {!readOnly && (
          <>
            <Button
              variant="ghost"
              aria-label="New tab"
              title="New tab"
              className={cn(TAB, 'udi:h-auto udi:rounded-b-none udi:text-udi-text-secondary')}
              onClick={() => {
                addTab();
                trackEvent('tab_opened', { forked: false });
              }}
            >
              <Plus />
            </Button>
            <Button
              variant="ghost"
              aria-label="Duplicate tab"
              title="Duplicate this tab, with its conversation and filters"
              className={cn(TAB, 'udi:h-auto udi:rounded-b-none udi:text-udi-text-secondary')}
              onClick={() => {
                addTab({ forkFrom: activeTabId });
                trackEvent('tab_opened', { forked: true });
              }}
            >
              <Copy />
            </Button>
          </>
        )}
      </div>
      {!readOnly && (
        <div className={cn(TAB, 'udi:gap-1 udi:bg-muted udi:py-1')}>
          <GridSettingsButton />
          <ShareMenu />
        </div>
      )}
    </div>
  );
}
