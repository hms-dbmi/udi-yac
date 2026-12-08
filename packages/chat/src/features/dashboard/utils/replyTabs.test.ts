import { describe, expect, it } from 'vitest';
import { createDataPackageStore } from '@/features/data-package';
import type { UDIPlugin } from '@/types/plugins';
import { MAIN_TAB_ID, createTabsStore } from '../stores/tabsStore';
import { openReplyTab } from './replyTabs';

const plugin = (placement: 'card' | 'tab'): UDIPlugin => ({
  id: placement,
  label: placement === 'tab' ? 'Patient timelines' : 'Viewer',
  placement,
  subject: 'Patient',
  tools: [{ name: `${placement}_view`, description: 'x', parameters: { type: 'object' } }],
  Component: () => null,
});
const call = (name: string, args: Record<string, unknown> = {}) => ({ name, arguments: args });

describe('openReplyTab', () => {
  const setup = () => createTabsStore(createDataPackageStore());

  it('forks the source tab for an OpenTab, named by it', () => {
    const tabs = setup();
    tabs
      .getState()
      .getActiveTab()
      .conversation.getState()
      .addMessage({ role: 'user', content: 'q' });
    const opened = openReplyTab(tabs, MAIN_TAB_ID, [call('OpenTab', { title: 'By sex' })], []);
    expect(opened?.title).toBe('By sex');
    const fork = tabs.getState().getTab(opened!.tabId)!;
    expect(tabs.getState().activeTabId).toBe(fork.id);
    expect(fork.conversation.getState().messages[0].content).toBe('q');
  });

  it('opens a tab for a tab-placed plugin, named after the plugin', () => {
    const tabs = setup();
    const opened = openReplyTab(tabs, MAIN_TAB_ID, [call('tab_view')], [plugin('tab')]);
    expect(opened?.title).toBe('Patient timelines');
  });

  it('opens no second tab when asked from the plugin’s own tab', () => {
    const tabs = setup();
    const first = openReplyTab(tabs, MAIN_TAB_ID, [call('tab_view')], [plugin('tab')])!;
    const own = tabs.getState().getTab(first.tabId)!;
    own.dashboard.getState().addPluginCard('0-0', { tool: 'tab_view', args: {}, placement: 'tab' });
    expect(openReplyTab(tabs, own.id, [call('tab_view')], [plugin('tab')])).toBeNull();
    expect(tabs.getState().tabs).toHaveLength(2);
  });

  it('opens nothing for a card plugin or an ordinary reply', () => {
    const tabs = setup();
    expect(openReplyTab(tabs, MAIN_TAB_ID, [call('card_view')], [plugin('card')])).toBeNull();
    expect(openReplyTab(tabs, MAIN_TAB_ID, [call('FilterData')], [plugin('tab')])).toBeNull();
    expect(tabs.getState().tabs).toHaveLength(1);
  });

  it('opens one tab for an OpenTab plus a tab plugin, named by the OpenTab', () => {
    const tabs = setup();
    const opened = openReplyTab(
      tabs,
      MAIN_TAB_ID,
      [call('OpenTab', { title: 'Mine' }), call('tab_view')],
      [plugin('tab')],
    );
    expect(opened?.title).toBe('Mine');
    expect(tabs.getState().tabs).toHaveLength(2);
  });
});
