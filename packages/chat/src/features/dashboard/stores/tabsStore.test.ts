import { describe, expect, it, vi } from 'vitest';
import { createDataPackageStore } from '@/features/data-package';
import { MAIN_TAB_ID, MOUNTED_TABS, createTabsStore, tabScope } from './tabsStore';
import { applyTabbedSessionExport } from '../utils/applySessionExport';
import { currentTabsExport, parseSessionExport } from '../utils/dashboardSerialization';

const COL = 'col:donors.sex';
const sexFilter = (values: string[]) => ({
  dataSourceKey: 'donors',
  type: 'point' as const,
  selection: { sex: values },
});
const host = {
  id: 'site',
  dataSourceKey: 'donors',
  type: 'point' as const,
  selection: { sex: ['F'] },
};

function setup() {
  const onClose = vi.fn();
  const tabs = createTabsStore(createDataPackageStore(), onClose);
  return { tabs, onClose, main: () => tabs.getState().getTab(MAIN_TAB_ID)! };
}

describe('tabsStore', () => {
  it('starts with one main tab on the default selection scope', () => {
    const { tabs } = setup();
    expect(tabs.getState().tabs.map((t) => t.id)).toEqual([MAIN_TAB_ID]);
    expect(tabScope(MAIN_TAB_ID)).toBe('');
    expect(tabScope('tab-x')).toBe('tab-x');
  });

  it('opens a blank tab with its own stores, and activates it', () => {
    const { tabs, main } = setup();
    main().conversation.getState().addMessage({ role: 'user', content: 'hi' });
    const id = tabs.getState().addTab({ name: '  Second  ' });
    const tab = tabs.getState().getTab(id)!;
    expect(tabs.getState().activeTabId).toBe(id);
    expect(tab.name).toBe('Second');
    expect(tab.conversation).not.toBe(main().conversation);
    expect(tab.conversation.getState().messages).toEqual([]);
  });

  it('forks a tab: conversation and filters copied, host filters left to the host', () => {
    const { tabs, main } = setup();
    main().conversation.getState().addMessage({ role: 'user', content: 'show Group 3' });
    main()
      .dataFilters.getState()
      .setFilter(COL, sexFilter(['Male']));
    main().dataFilters.getState().applyExternalFilters([host]);
    main().dashboard.setState({ gridCols: 5, gridColsAuto: false, gridRowHeight: 90 });

    const id = tabs.getState().addTab({ forkFrom: MAIN_TAB_ID });
    const fork = tabs.getState().getTab(id)!;
    expect(fork.name).toBe('Dashboard (copy)');
    expect(fork.conversation.getState().messages).toEqual([
      { role: 'user', content: 'show Group 3' },
    ]);
    // A fork is a new conversation, saved separately.
    expect(fork.conversation.getState().conversationId).not.toBe(
      main().conversation.getState().conversationId,
    );
    const selections = fork.dataFilters.getState().dataSelections;
    expect(selections[COL].selection).toEqual({ sex: ['Male'] });
    expect(selections['host-filter-site']).toBeUndefined();
    expect(fork.dashboard.getState()).toMatchObject({
      gridCols: 5,
      gridColsAuto: false,
      gridRowHeight: 90,
    });
    // Editing the fork leaves the original alone.
    fork.dataFilters.getState().setFilter(COL, sexFilter(['Female']));
    expect(main().dataFilters.getState().dataSelections[COL].selection).toEqual({ sex: ['Male'] });
  });

  it('never closes the last tab, and activates a neighbour when closing the active one', () => {
    const { tabs, onClose } = setup();
    tabs.getState().closeTab(MAIN_TAB_ID);
    expect(tabs.getState().tabs).toHaveLength(1);
    expect(onClose).not.toHaveBeenCalled();

    const b = tabs.getState().addTab({ name: 'B' });
    const c = tabs.getState().addTab({ name: 'C' });
    tabs.getState().setActiveTab(b);
    tabs.getState().closeTab(b);
    expect(tabs.getState().tabs.map((t) => t.name)).toEqual(['Dashboard', 'C']);
    expect(tabs.getState().activeTabId).toBe(c);
    expect(onClose).toHaveBeenCalledWith(b);
  });

  it(`keeps at most ${MOUNTED_TABS} tabs mounted, most recently used first`, () => {
    const { tabs } = setup();
    const ids = [MAIN_TAB_ID, ...[1, 2, 3].map((n) => tabs.getState().addTab({ name: `T${n}` }))];
    expect(tabs.getState().mounted).toEqual([ids[3], ids[2], ids[1]]);
    tabs.getState().setActiveTab(MAIN_TAB_ID);
    expect(tabs.getState().mounted).toEqual([MAIN_TAB_ID, ids[3], ids[2]]);
  });

  it('renames, ignoring a blank name', () => {
    const { tabs } = setup();
    tabs.getState().renameTab(MAIN_TAB_ID, 'Overview');
    tabs.getState().renameTab(MAIN_TAB_ID, '   ');
    expect(tabs.getState().getActiveTab().name).toBe('Overview');
  });

  it('resets to one blank main tab and reports every tab it dropped', () => {
    const { tabs, onClose, main } = setup();
    main().conversation.getState().addMessage({ role: 'user', content: 'hi' });
    const b = tabs.getState().addTab();
    tabs.getState().resetTabs();
    expect(tabs.getState().tabs.map((t) => t.id)).toEqual([MAIN_TAB_ID]);
    expect(main().conversation.getState().messages).toEqual([]);
    expect(onClose.mock.calls.map(([id]) => id).sort()).toEqual([MAIN_TAB_ID, b].sort());
  });
});

describe('tabbed session export', () => {
  it('exports a lone default tab exactly as before tabs existed', () => {
    const { tabs } = setup();
    const exported = currentTabsExport(tabs.getState(), 'Dashboard');
    expect(exported).not.toHaveProperty('tabs');
    expect(exported).not.toHaveProperty('tabName');
    expect(exported).not.toHaveProperty('activeTab');
  });

  it('round-trips every tab, its name and the active tab', () => {
    const { tabs, main } = setup();
    main().conversation.getState().addMessage({ role: 'user', content: 'one' });
    const b = tabs.getState().addTab({ name: 'Group 3 by sex' });
    tabs.getState().getTab(b)!.conversation.getState().addMessage({ role: 'user', content: 'two' });
    tabs
      .getState()
      .getTab(b)!
      .dataFilters.getState()
      .setFilter(COL, sexFilter(['Male']));

    const json = JSON.parse(JSON.stringify(currentTabsExport(tabs.getState(), 'Dashboard')));
    const parsed = parseSessionExport(json);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    const { tabs: restored } = setup();
    applyTabbedSessionExport(parsed.value, restored, null);
    const state = restored.getState();
    expect(state.tabs.map((t) => t.name)).toEqual(['Dashboard', 'Group 3 by sex']);
    expect(state.getActiveTab().name).toBe('Group 3 by sex');
    expect(state.getActiveTab().conversation.getState().messages[0].content).toBe('two');
    expect(state.getActiveTab().dataFilters.getState().dataSelections[COL].selection).toEqual({
      sex: ['Male'],
    });
    expect(state.tabs[0].conversation.getState().messages[0].content).toBe('one');
  });

  it('drops a malformed tab rather than the whole session', () => {
    const { tabs } = setup();
    const good = currentTabsExport(tabs.getState(), 'Dashboard');
    const parsed = parseSessionExport({
      ...good,
      tabs: [{ conversation: 'nope' }, { ...good, tabName: 'Kept' }],
      activeTab: 9,
    });
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.value.tabs?.map((t) => t.tabName)).toEqual(['Kept']);
    expect(parsed.value.activeTab).toBeUndefined();
  });
});
