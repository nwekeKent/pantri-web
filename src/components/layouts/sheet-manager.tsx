import { useSheetStore } from "@/store";
import { NewListSheet, ListOptionsSheet } from "@/features/lists";
import {
  NewRecipeSheet,
  RecipeOptionsSheet,
  PushToListSheet,
} from "@/features/recipes";
import {
  AddItemsSheet,
  CategoryFilterSheet,
} from "@/features/pantry";
import type { GroupBy } from "@/features/lists";

export function SheetManager() {
  const { activeSheet, sheetProps, close } = useSheetStore();

  return (
    <>
      {/* Pantry */}
      <AddItemsSheet
        open={activeSheet === "add-items"}
        onClose={close}
        defaultCategoryId={sheetProps.categoryId as string | undefined}
        householdId={sheetProps.householdId as string | undefined}
      />

      <CategoryFilterSheet
        open={activeSheet === "category-filter"}
        onClose={close}
        selected={(sheetProps.selected as string | null) ?? null}
        householdId={sheetProps.householdId as string | undefined}
        onSelect={(categoryId) => {
          // TODO: wire to pantry page filter state when backend is ready
          console.log("Category filter set to", categoryId);
        }}
      />

      {/* Lists */}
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
          // Re-open as edit mode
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
