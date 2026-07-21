export { ListDetailPage, ListsPage } from "./pages";
export {
  InlineAddItem,
  ListCard,
  ListGroupHeader,
  ListItemRow,
  ListOptionsSheet,
  ListProgressBar,
  NewListSheet,
} from "./components";
export { useLists, useListDetail, useAllListItems } from "./hooks";

// Stub for recipes module — will be replaced when recipes are wired
export function getLists(): Array<{
  id: string;
  name: string;
  itemCount: number;
  type: string;
  archivedAt?: unknown;
}> {
  return [];
}
export type {
  GroupBy,
  ListItem,
  ListOrigin,
  ListSummary,
  ListType,
  ShoppingList,
} from "./types";
