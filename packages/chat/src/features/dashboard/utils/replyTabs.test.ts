import { describe, expect, it } from 'vitest';
import { createDataPackageStore } from '@/features/data-package';
import { MAIN_TAB_ID, createTabsStore } from '../stores/tabsStore';
import { openReplyTab } from './replyTabs';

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
    const opened = openReplyTab(tabs, MAIN_TAB_ID, [call('OpenTab', { title: 'By sex' })]);
    expect(opened?.title).toBe('By sex');
    const fork = tabs.getState().getTab(opened!.tabId)!;
    expect(tabs.getState().activeTabId).toBe(fork.id);
    expect(fork.conversation.getState().messages[0].content).toBe('q');
  });

  it('opens nothing for a plugin call or an ordinary reply', () => {
    const tabs = setup();
    expect(openReplyTab(tabs, MAIN_TAB_ID, [call('chronicle_timeline')])).toBeNull();
    expect(openReplyTab(tabs, MAIN_TAB_ID, [call('FilterData')])).toBeNull();
    expect(tabs.getState().tabs).toHaveLength(1);
  });

  it('opens one tab for an OpenTab plus a plugin call, named by the OpenTab', () => {
    const tabs = setup();
    const opened = openReplyTab(tabs, MAIN_TAB_ID, [
      call('OpenTab', { title: 'Mine' }),
      call('chronicle_timeline'),
    ]);
    expect(opened?.title).toBe('Mine');
    expect(tabs.getState().tabs).toHaveLength(2);
  });
});
