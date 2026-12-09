import { createStore } from 'zustand/vanilla';
import type { ActiveVisualization } from './dashboardStore';

/** When the user closed a chart: the message count at the time, which places
 *  the chat's "You closed …" divider, and the clock time, for its card. */
export interface CloseNote {
  at: number;
  time: number;
}

export interface MemoryBankState {
  closedVisualizations: Map<string, ActiveVisualization>;
  /** Only for charts the user closed: one the agent closed or replaced says so
   *  in its reply, and an old session's closed charts have no record. */
  closeNotes: Record<string, CloseNote>;
  addToMemoryBank: (key: string, viz: ActiveVisualization, note?: CloseNote) => void;
  removeFromMemoryBank: (key: string) => void;
  clearMemoryBank: () => void;
}

export function createMemoryBankStore() {
  return createStore<MemoryBankState>()((set) => ({
    closedVisualizations: new Map(),
    closeNotes: {},

    addToMemoryBank: (key, viz, note) => {
      set((state) => {
        const next = new Map(state.closedVisualizations);
        next.set(key, viz);
        const closeNotes = { ...state.closeNotes };
        if (note) closeNotes[key] = note;
        else delete closeNotes[key];
        return { closedVisualizations: next, closeNotes };
      });
    },

    removeFromMemoryBank: (key) => {
      set((state) => {
        const next = new Map(state.closedVisualizations);
        next.delete(key);
        const closeNotes = { ...state.closeNotes };
        delete closeNotes[key];
        return { closedVisualizations: next, closeNotes };
      });
    },

    clearMemoryBank: () => set({ closedVisualizations: new Map(), closeNotes: {} }),
  }));
}
