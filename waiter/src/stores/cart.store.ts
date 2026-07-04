import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { QuickNoteTag } from '@restaurant-system/api-client';

export interface CartLine {
  /** Local-only id (not the server order-item id) — stable React key + swipe-to-remove target. */
  localId: string;
  menuItemId: string;
  menuItemName: string;
  unitPrice: number;
  quantity: number;
  note: string | null;
  quickNotes: QuickNoteTag[];
}

interface QuickAddItem {
  id: string;
  name: string;
  price: number;
}

interface CartState {
  tableId: string | null;
  tableNumber: number | null;
  /** Set when this cart represents "add items to an existing order" rather than a brand-new order. */
  orderId: string | null;
  lines: CartLine[];
  startForTable: (tableId: string, tableNumber: number) => void;
  startForExistingOrder: (tableId: string, tableNumber: number, orderId: string) => void;
  addLine: (line: Omit<CartLine, 'localId'>) => void;
  /** Card's inline stepper: adjusts the note-less "quick" line for a menu item, creating/removing it as needed. */
  adjustQuickQuantity: (item: QuickAddItem, delta: number) => void;
  updateQuantity: (localId: string, quantity: number) => void;
  updateNote: (localId: string, note: string | null, quickNotes: QuickNoteTag[]) => void;
  removeLine: (localId: string) => void;
  clear: () => void;
}

function isQuickLine(line: CartLine, menuItemId: string): boolean {
  return line.menuItemId === menuItemId && line.note === null && line.quickNotes.length === 0;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      tableId: null,
      tableNumber: null,
      orderId: null,
      lines: [],
      startForTable: (tableId, tableNumber) => {
        if (get().tableId !== tableId || get().orderId !== null) set({ tableId, tableNumber, orderId: null, lines: [] });
      },
      startForExistingOrder: (tableId, tableNumber, orderId) => {
        if (get().tableId !== tableId || get().orderId !== orderId) set({ tableId, tableNumber, orderId, lines: [] });
      },
      addLine: (line) =>
        set((state) => ({
          lines: [...state.lines, { ...line, localId: crypto.randomUUID() }],
        })),
      adjustQuickQuantity: (item, delta) =>
        set((state) => {
          const existing = state.lines.find((l) => isQuickLine(l, item.id));
          if (!existing) {
            if (delta <= 0) return state;
            return {
              lines: [
                ...state.lines,
                { localId: crypto.randomUUID(), menuItemId: item.id, menuItemName: item.name, unitPrice: item.price, quantity: delta, note: null, quickNotes: [] },
              ],
            };
          }
          const nextQuantity = existing.quantity + delta;
          return {
            lines: nextQuantity <= 0
              ? state.lines.filter((l) => l.localId !== existing.localId)
              : state.lines.map((l) => (l.localId === existing.localId ? { ...l, quantity: nextQuantity } : l)),
          };
        }),
      updateQuantity: (localId, quantity) =>
        set((state) => ({
          lines: quantity <= 0
            ? state.lines.filter((l) => l.localId !== localId)
            : state.lines.map((l) => (l.localId === localId ? { ...l, quantity } : l)),
        })),
      updateNote: (localId, note, quickNotes) =>
        set((state) => ({
          lines: state.lines.map((l) => (l.localId === localId ? { ...l, note, quickNotes } : l)),
        })),
      removeLine: (localId) => set((state) => ({ lines: state.lines.filter((l) => l.localId !== localId) })),
      clear: () => set({ tableId: null, tableNumber: null, orderId: null, lines: [] }),
    }),
    { name: 'waiter-cart-storage' },
  ),
);

export function useQuickQuantity(menuItemId: string): number {
  return useCartStore((state) => state.lines.find((l) => isQuickLine(l, menuItemId))?.quantity ?? 0);
}

export function cartTotal(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
}
