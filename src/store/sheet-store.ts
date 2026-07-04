import { create } from "zustand";

export type SheetName =
  | "add-items"
  | "confirm-delete-item"
  | "new-list"
  | "list-options"
  | "add-to-list"
  | "category-filter"
  | "confirm-archive-list"
  | "confirm-delete-list"
  | "new-recipe"
  | "edit-recipe"
  | "push-to-list"
  | "recipe-options"
  | "confirm-delete-recipe"
  | "edit-profile"
  | "add-category"
  | "edit-category"
  | "invite-member"
  | "confirm-remove-member"
  | "confirm-leave"
  | "confirm-delete-household"
  | "move-category";

interface SheetStore {
  activeSheet: SheetName | null;
  sheetProps: Record<string, unknown>;
  open: (sheet: SheetName, props?: Record<string, unknown>) => void;
  close: () => void;
}

export const useSheetStore = create<SheetStore>((set) => ({
  activeSheet: null,
  sheetProps: {},
  open: (sheet, props = {}) => set({ activeSheet: sheet, sheetProps: props }),
  close: () => set({ activeSheet: null, sheetProps: {} }),
}));
