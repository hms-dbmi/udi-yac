import { useState, type KeyboardEvent } from 'react';
import { Copy, Plus, X } from 'lucide-react';
import { useGlobal, useTabs, useTabsStore, useTracker } from '@/app/UDIChatContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

/**
 * The dashboard's tabs. Each tab is a session of its own: its conversation,
 * charts and filters. "+" opens a blank one; Duplicate forks the active tab,
 * conversation and filters included. Double-click a tab to rename it.
 *
 * In read-only, tabs can be switched but not changed, and the strip shows
 * only when there is more than one tab to switch between.
 */
export function TabStrip() {
  const tabsStore = useTabsStore();
  const tabs = useTabs((s) => s.tabs);
  const activeTabId = useTabs((s) => s.activeTabId);
  const readOnly = useGlobal((s) => s.readOnly);
  const trackEvent = useTracker();
  const [editing, setEditing] = useState<string | null>(null);

  if (readOnly && tabs.length < 2) return null;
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
    <div className="udi:flex udi:items-center udi:gap-1 udi:border-b udi:bg-background udi:px-2 udi:pt-1.5">
      <div
        role="tablist"
        aria-label="Dashboard tabs"
        className="udi:flex udi:min-w-0 udi:gap-1 udi:overflow-x-auto"
      >
        {tabs.map((tab, index) => {
          const active = tab.id === activeTabId;
          return (
            <div
              key={tab.id}
              className={cn(
                'udi:group udi:flex udi:shrink-0 udi:items-center udi:rounded-t-md udi:border udi:border-b-0 udi:text-sm',
                active
                  ? 'udi:bg-muted udi:font-medium'
                  : 'udi:border-transparent udi:text-muted-foreground',
              )}
            >
              {editing === tab.id ? (
                <Input
                  autoFocus
                  aria-label="Tab name"
                  defaultValue={tab.name}
                  className="udi:h-7 udi:w-40"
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
                  className="udi:max-w-48 udi:truncate udi:px-3 udi:py-1"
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
                  className={cn(
                    'udi:mr-1',
                    !active &&
                      'udi:opacity-0 udi:group-hover:opacity-100 udi:focus-visible:opacity-100',
                  )}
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
            size="icon-xs"
            aria-label="New tab"
            title="New tab"
            onClick={() => {
              addTab();
              trackEvent('tab_opened', { forked: false });
            }}
          >
            <Plus />
          </Button>
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Duplicate tab"
            title="Duplicate this tab, with its conversation and filters"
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
  );
}
