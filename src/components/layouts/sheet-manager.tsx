import { useSheetStore } from "@/store";
import { NewListSheet, ListOptionsSheet } from "@/features/lists";
import {
  NewRecipeSheet,
  RecipeOptionsSheet,
  PushToListSheet,
} from "@/features/recipes";
import { AddItemsSheet, CategoryFilterSheet } from "@/features/pantry";
import { useMutation } from "convex/react";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

export function SheetManager() {
  const { activeSheet, sheetProps, close } = useSheetStore();

  const createListMutation = useMutation(api.lists.createList);
  const renameListMutation = useMutation(api.lists.renameList);
  const archiveListMutation = useMutation(api.lists.archiveList);
  const unarchiveListMutation = useMutation(api.lists.unarchiveList);
  const deleteListMutation = useMutation(api.lists.deleteList);

  const householdId = sheetProps.householdId as string | undefined;

  return (
    <>
      {/* Pantry */}
      <AddItemsSheet
        open={activeSheet === "add-items"}
        onClose={close}
        defaultCategoryId={sheetProps.categoryId as string | undefined}
      />

      <CategoryFilterSheet
        open={activeSheet === "category-filter"}
        onClose={close}
        selected={(sheetProps.selected as string | null) ?? null}
        onSelect={(categoryId) => {
          console.log("Category filter set to", categoryId);
        }}
      />

      {/* Lists */}
      <NewListSheet
        open={activeSheet === "new-list"}
        onClose={close}
        onCreate={async (name, groupBy) => {
          if (!householdId) return;
          await toast.promise(
            createListMutation({
              householdId: householdId as Id<"households">,
              name,
              groupBy,
            }),
            {
              loading: "Creating list…",
              success: `"${name}" created`,
              error: (err) => `Could not create list: ${getErrorMessage(err)}`,
            },
          );
          close();
        }}
      />

      <ListOptionsSheet
        open={activeSheet === "list-options"}
        onClose={close}
        listName={(sheetProps.listName as string) ?? "List"}
        isRestock={Boolean(sheetProps.isRestock)}
        isArchived={Boolean(sheetProps.isArchived)}
        onRename={() => {
          // Opens inline rename via prompt or separate sheet
          const newName = prompt("New name", sheetProps.listName as string);
          if (newName?.trim()) {
            void toast.promise(
              renameListMutation({
                listId: sheetProps.listId as Id<"shoppingLists">,
                name: newName.trim(),
              }),
              {
                loading: "Renaming…",
                success: `Renamed to "${newName.trim()}"`,
                error: (err) =>
                  `Could not rename: ${getErrorMessage(err)}`,
              },
            );
          }
        }}
        onChangeGroupBy={() => {
          close();
          // TODO: implement group-by change sheet
          console.log("Change group by", sheetProps.listId);
        }}
        onArchive={() => {
          void toast.promise(
            archiveListMutation({
              listId: sheetProps.listId as Id<"shoppingLists">,
            }),
            {
              loading: "Archiving…",
              success: "List archived",
              error: (err) =>
                `Could not archive: ${getErrorMessage(err)}`,
            },
          );
          close();
        }}
        onUnarchive={() => {
          void toast.promise(
            unarchiveListMutation({
              listId: sheetProps.listId as Id<"shoppingLists">,
            }),
            {
              loading: "Restoring…",
              success: "List restored",
              error: (err) =>
                `Could not restore: ${getErrorMessage(err)}`,
            },
          );
          close();
        }}
        onDelete={() => {
          void toast.promise(
            deleteListMutation({
              listId: sheetProps.listId as Id<"shoppingLists">,
            }),
            {
              loading: "Deleting…",
              success: "List deleted",
              error: (err) =>
                `Could not delete: ${getErrorMessage(err)}`,
            },
          );
          close();
        }}
      />

      {/* Recipes */}
      <NewRecipeSheet
        open={activeSheet === "new-recipe"}
        onClose={close}
        recipeId={(sheetProps.recipeId as string) ?? undefined}
      />

      <RecipeOptionsSheet
        open={activeSheet === "recipe-options"}
        onClose={close}
        recipeName={(sheetProps.recipeName as string) ?? "Recipe"}
        onEdit={() => {
          close();
          setTimeout(() => {
            useSheetStore
              .getState()
              .open("new-recipe", { recipeId: sheetProps.recipeId });
          }, 50);
        }}
        onDuplicate={() => {
          // TODO: wire to Convex mutation
          console.log("Duplicate recipe", sheetProps.recipeId);
          close();
        }}
        onDelete={() => {
          close();
          setTimeout(() => {
            useSheetStore.getState().open("confirm-delete-recipe", {
              recipeId: sheetProps.recipeId,
              recipeName: sheetProps.recipeName,
            });
          }, 50);
        }}
      />

      <PushToListSheet
        open={activeSheet === "push-to-list"}
        onClose={close}
        recipeId={(sheetProps.recipeId as string) ?? undefined}
      />
    </>
  );
}
