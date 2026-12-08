import { afterEach, describe, expect, it } from 'vitest';
import { createDataPackageStore } from '@/features/data-package/stores/dataPackageStore';
import { createTabsStore } from '@/features/dashboard/stores/tabsStore';
import {
  __resetSnapshotRegistryForTests,
  captureCurrentSession,
  currentConversationId,
  registerSnapshotSource,
} from './snapshotRegistry';

afterEach(() => {
  __resetSnapshotRegistryForTests();
});

const tabsWith = (content: string) => {
  const tabs = createTabsStore(createDataPackageStore());
  tabs.getState().getActiveTab().conversation.getState().addMessage({ role: 'user', content });
  return tabs;
};

describe('snapshotRegistry', () => {
  it('returns null when no source has been registered', () => {
    expect(captureCurrentSession()).toBeNull();
  });

  it('captures messages + dashboard export after registration', () => {
    registerSnapshotSource(tabsWith('hello'));

    const snapshot = captureCurrentSession();
    expect(snapshot).not.toBeNull();
    expect(snapshot?.version).toBe(1);
    expect(snapshot?.conversation.messages).toEqual([{ role: 'user', content: 'hello' }]);
    expect(snapshot?.layout).toEqual({ items: [] });
    expect(snapshot?.visualizations).toEqual([]);
    // One default tab exports exactly as before tabs existed.
    expect(snapshot).not.toHaveProperty('tabs');
    expect(snapshot).not.toHaveProperty('tabName');
  });

  it('captures every tab, and the active tab and conversation', () => {
    const tabs = tabsWith('first tab');
    const id = tabs.getState().addTab({ name: 'Second' });
    tabs
      .getState()
      .getTab(id)!
      .conversation.getState()
      .addMessage({ role: 'user', content: 'two' });
    registerSnapshotSource(tabs);

    const snapshot = captureCurrentSession();
    expect(snapshot?.conversation.messages[0].content).toBe('first tab');
    expect(snapshot?.tabs?.map((t) => [t.tabName, t.conversation.messages[0].content])).toEqual([
      ['Second', 'two'],
    ]);
    expect(snapshot?.activeTab).toBe(1);
    expect(currentConversationId()).toBe(
      tabs.getState().getTab(id)!.conversation.getState().conversationId,
    );
  });

  it('returns the latest registered source on overwrite', () => {
    registerSnapshotSource(tabsWith('first'));
    registerSnapshotSource(tabsWith('second'));
    expect(captureCurrentSession()?.conversation.messages[0].content).toBe('second');
  });

  it('returns null when the dashboard exporter throws', () => {
    const tabs = tabsWith('x');
    const dashboard = tabs.getState().getActiveTab().dashboard;
    // The dashboard store itself is the source of the crash.
    dashboard.setState({
      exportDashboard: () => {
        throw new Error('boom');
      },
    });
    registerSnapshotSource(tabs);
    expect(captureCurrentSession()).toBeNull();
  });
});
