import { useRouter } from "@tanstack/react-router";
import { useSheetStore } from "@/store/index";
import { NewListSheet, ListOptionsSheet } from "@/features/lists";
import {
  NewRecipeSheet,
  PushToListSheet,
} from "@/features/recipes";
import { AddItemsSheet, AddToListSheet, CategoryFilterSheet } from "@/features/pantry";
import { useMutation } from "convex/react";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

export function SheetManager() {
  const router = useRouter();
  const { activeSheet, sheetProps, close } = useSheetStore();

  const createListMutation = useMutation(api.lists.createList);
  const navigateToListRoot = () =>
    router.navigate({ to: "/app/shopping-lists" });

  const archiveListMutation = useMutation(api.lists.archiveList);
  const unarchiveListMutation = useMutation(api.lists.unarchiveList);
  const deleteListMutation = useMutation(api.lists.deleteList);

  const householdId = sheetProps.householdId as string | undefined;

  return (
    <>
      {activeSheet === "add-items" ? (
        <AddItemsSheet
          open
          onClose={close}
          defaultCategoryId={sheetProps.categoryId as string | undefined}
        />
      ) : null}

      {activeSheet === "add-to-list" ? (
        <AddToListSheet
          open
          onClose={close}
          itemId={sheetProps.itemId as string | undefined}
        />
      ) : null}

      {activeSheet === "category-filter" ? (
        <CategoryFilterSheet
          open
          onClose={close}
          selected={(sheetProps.selected as string | null) ?? null}
          onSelect={() => {}}
        />
      ) : null}

      {activeSheet === "new-list" ? (
        <NewListSheet
          open
          onClose={close}
          onCreate={(name) => {
            if (!householdId) return;
            close();
            createListMutation({
              householdId: householdId as Id<"households">,
              name,
              groupBy: "category",
            }).catch((err) => {
              toast.error(`Could not create list: ${getErrorMessage(err)}`);
            });
          }}
        />
      ) : null}

      {activeSheet === "list-options" ? (
        <ListOptionsSheet
          open
          onClose={close}
          listName={(sheetProps.listName as string) ?? "List"}
          isRestock={Boolean(sheetProps.isRestock)}
          isArchived={Boolean(sheetProps.isArchived)}
          onArchive={() => {
            close();
            archiveListMutation({
              listId: sheetProps.listId as Id<"shoppingLists">,
            }).catch((err) => {
              toast.error(`Could not archive: ${getErrorMessage(err)}`);
            });
          }}
          onUnarchive={() => {
            close();
            unarchiveListMutation({
              listId: sheetProps.listId as Id<"shoppingLists">,
            }).catch((err) => {
              toast.error(`Could not restore: ${getErrorMessage(err)}`);
            });
          }}
          onDelete={() => {
            const listId = sheetProps.listId as Id<"shoppingLists">;
            close();
            navigateToListRoot();
            deleteListMutation({ listId }).catch((err) => {
              toast.error(`Could not delete: ${getErrorMessage(err)}`);
            });
          }}
        />
      ) : null}

      {activeSheet === "new-recipe" ? (
        <NewRecipeSheet
          open
          onClose={close}
          recipeId={(sheetProps.recipeId as string) ?? undefined}
          mode={(sheetProps.mode as string) ?? undefined}
        />
      ) : null}

      {activeSheet === "push-to-list" ? (
        <PushToListSheet
          open
          onClose={close}
          recipeId={(sheetProps.recipeId as string) ?? undefined}
        />
      ) : null}
    </>
  );
}
