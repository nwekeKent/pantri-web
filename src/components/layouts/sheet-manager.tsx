import { lazy, Suspense } from "react";
import { useRouter } from "@tanstack/react-router";
import { useSheetStore } from "@/store/index";
import { useMutation } from "convex/react";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

const NewListSheet = lazy(() =>
  import("@/features/lists/components/new-list-sheet").then((module) => ({
    default: module.NewListSheet,
  })),
);
const ListOptionsSheet = lazy(() =>
  import("@/features/lists/components/list-options-sheet").then((module) => ({
    default: module.ListOptionsSheet,
  })),
);
const NewRecipeSheet = lazy(() =>
  import("@/features/recipes/components/new-recipe-sheet").then((module) => ({
    default: module.NewRecipeSheet,
  })),
);
const PushToListSheet = lazy(() =>
  import("@/features/recipes/components/push-to-list-sheet").then((module) => ({
    default: module.PushToListSheet,
  })),
);
const AddItemsSheet = lazy(() =>
  import("@/features/pantry/forms/add-items-sheet").then((module) => ({
    default: module.AddItemsSheet,
  })),
);
const AddToListSheet = lazy(() =>
  import("@/features/pantry/forms/add-to-list-sheet").then((module) => ({
    default: module.AddToListSheet,
  })),
);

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
    <Suspense fallback={null}>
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

      {activeSheet === "new-list" ? (
        <NewListSheet
          open
          onClose={close}
          onCreate={async (name) => {
            if (!householdId) return;
            await toast.promise(
              createListMutation({
                householdId: householdId as Id<"households">,
                name,
                groupBy: "category",
              }),
              {
                loading: "Creating list…",
                success: "List created",
                error: (err) => `Could not create list: ${getErrorMessage(err)}`,
              },
            );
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
          onDelete={async () => {
            const listId = sheetProps.listId as Id<"shoppingLists">;
            await toast.promise(deleteListMutation({ listId }), {
              loading: "Deleting list…",
              success: "List deleted",
              error: (err) => `Could not delete: ${getErrorMessage(err)}`,
            });
            await navigateToListRoot();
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
    </Suspense>
  );
}
