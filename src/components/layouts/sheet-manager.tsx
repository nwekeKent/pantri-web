import { useSheetStore } from "@/store";
import { NewListSheet, ListOptionsSheet } from "@/features/lists";
import type { GroupBy } from "@/features/lists";

export function SheetManager() {
  const { activeSheet, sheetProps, close } = useSheetStore();

  return (
    <>
      <NewListSheet
        open={activeSheet === "new-list"}
        onClose={close}
        onCreate={(name: string, groupBy: GroupBy) => {
          // TODO: wire to Convex mutation when backend is ready
          console.log("Create list", { name, groupBy });
          close();
        }}
      />

      <ListOptionsSheet
        open={activeSheet === "list-options"}
        onClose={close}
        listName={(sheetProps.listName as string) ?? "List"}
        isArchived={Boolean(sheetProps.isArchived)}
        onRename={() => {
          // TODO: implement rename sheet
          console.log("Rename list", sheetProps.listId);
        }}
        onChangeGroupBy={() => {
          // TODO: implement group-by change
          console.log("Change group by", sheetProps.listId);
        }}
        onArchive={() => {
          // TODO: wire to Convex mutation
          console.log("Archive list", sheetProps.listId);
          close();
        }}
        onUnarchive={() => {
          // TODO: wire to Convex mutation
          console.log("Unarchive list", sheetProps.listId);
          close();
        }}
        onDelete={() => {
          // TODO: wire to Convex mutation
          console.log("Delete list", sheetProps.listId);
          close();
        }}
      />
    </>
  );
}
