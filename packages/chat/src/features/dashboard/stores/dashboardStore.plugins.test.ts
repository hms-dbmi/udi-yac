import { describe, expect, it } from 'vitest';
import { createDashboardStore, type PluginCard } from './dashboardStore';
import { createMemoryBankStore } from './memoryBankStore';

const card = (): PluginCard => ({ tool: 'chronicle_timeline', args: { view: 'multi' } });

describe('dashboardStore plugin cards', () => {
  it('adds a card to the grid, once', () => {
    const store = createDashboardStore();
    store.getState().addPluginCard('2-0', card());
    store.getState().addPluginCard('2-0', card());
    expect([...store.getState().pluginCards.keys()]).toEqual(['2-0']);
    expect(store.getState().layout.items.map((it) => it.i)).toEqual(['2-0']);
  });

  it('puts a new view first, across the full width', () => {
    const store = createDashboardStore();
    store.getState().addPluginCard('1-0', card());
    store.getState().addPluginCard('3-0', card());
    const [first] = [...store.getState().layout.items].sort((a, b) => a.y - b.y || a.x - b.x);
    expect(first.i).toBe('3-0');
    expect(first.w).toBe(store.getState().gridCols);
  });

  it('survives the layout updates react-grid-layout sends', () => {
    const store = createDashboardStore();
    store.getState().addPluginCard('2-0', card());
    const [item] = store.getState().layout.items;
    store.getState().setLayoutItems([{ ...item, x: 1 }]);
    expect(store.getState().layout.items).toMatchObject([{ i: '2-0', x: 1 }]);
  });

  it('closes without going to the memory bank', () => {
    const store = createDashboardStore();
    const bank = createMemoryBankStore();
    store.getState().addPluginCard('2-0', card());
    store.getState().closeVisualization('2-0', bank);
    expect(store.getState().pluginCards.size).toBe(0);
    expect(store.getState().layout.items).toEqual([]);
    expect(bank.getState().closedVisualizations.size).toBe(0);
  });

  it('round-trips through an export', () => {
    const store = createDashboardStore();
    store.getState().addPluginCard('2-0', card());
    const exported = store.getState().exportDashboard();
    expect(exported.pluginCards).toEqual([{ key: '2-0', ...card() }]);

    const restored = createDashboardStore();
    restored.getState().importDashboard(JSON.parse(JSON.stringify(exported)), null);
    expect(restored.getState().pluginCards.get('2-0')).toEqual(card());
    expect(restored.getState().layout.items.map((it) => it.i)).toEqual(['2-0']);
  });

  it('keeps an opened card chart-sized and titled, through an export and a repack', () => {
    const store = createDashboardStore();
    const opened: PluginCard = {
      tool: 'chronicle_event',
      args: { patient_id: 'C1', event: 'surgery:abc' },
      title: 'C1 · Surgery',
      size: 'chart',
    };
    store.getState().addPluginCard('2-0', card());
    store.getState().addPluginCard('plugin-x', opened, '2-0');
    const width = () => store.getState().layout.items.find((it) => it.i === 'plugin-x')!.w;
    expect(width()).toBeLessThan(store.getState().gridCols);
    store.getState().repackLayout();
    expect(width()).toBeLessThan(store.getState().gridCols);

    const exported = JSON.parse(JSON.stringify(store.getState().exportDashboard()));
    const restored = createDashboardStore();
    restored.getState().importDashboard({ ...exported, layout: { items: [] } }, null);
    expect(restored.getState().pluginCards.get('plugin-x')).toEqual(opened);
    const item = restored.getState().layout.items.find((it) => it.i === 'plugin-x')!;
    expect(item.w).toBeLessThan(restored.getState().gridCols);
  });

  it('exports no pluginCards key when there are none', () => {
    expect(createDashboardStore().getState().exportDashboard()).not.toHaveProperty('pluginCards');
  });
});
