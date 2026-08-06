import { lazy, Suspense, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useSheetStore } from "@/store/index";
import { useMutation } from "convex/react";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import type { SheetName } from "@/store/sheet-store";

type SheetSnapshot = {
  name: SheetName;
  props: Record<string, unknown>;
};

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
  const [snapshot, setSnapshot] = useState<SheetSnapshot | null>(() =>
    activeSheet ? { name: activeSheet, props: sheetProps } : null,
  );

  if (
    activeSheet !== null &&
    (snapshot?.name !== activeSheet || snapshot.props !== sheetProps)
  ) {
    setSnapshot({ name: activeSheet, props: sheetProps });
  }

  const displayedSheet = activeSheet ?? snapshot?.name ?? null;
  const displayedProps = activeSheet ? sheetProps : (snapshot?.props ?? {});
  const isOpen = activeSheet !== null;

  const handleExitComplete = () => {
    if (useSheetStore.getState().activeSheet !== null) return;
    setSnapshot(null);
  };

  const createListMutation = useMutation(api.lists.createList);
  const navigateToListRoot = () =>
    router.navigate({ to: "/app/shopping-lists" });

  const archiveListMutation = useMutation(api.lists.archiveList);
  const unarchiveListMutation = useMutation(api.lists.unarchiveList);
  const deleteListMutation = useMutation(api.lists.deleteList);

  const householdId = displayedProps.householdId as string | undefined;

  return (
    <Suspense fallback={null}>
      <>
        {displayedSheet === "add-items" ? (
          <AddItemsSheet
            open={isOpen}
            onClose={close}
            onExitComplete={handleExitComplete}
            defaultCategoryId={displayedProps.categoryId as string | undefined}
          />
        ) : null}

        {displayedSheet === "add-to-list" ? (
          <AddToListSheet
            open={isOpen}
            onClose={close}
            onExitComplete={handleExitComplete}
            itemId={displayedProps.itemId as string | undefined}
          />
        ) : null}

        {displayedSheet === "new-list" ? (
          <NewListSheet
            open={isOpen}
            onClose={close}
            onExitComplete={handleExitComplete}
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
                  error: (err) =>
                    `Could not create list: ${getErrorMessage(err)}`,
                },
              );
            }}
          />
        ) : null}

        {displayedSheet === "list-options" ? (
          <ListOptionsSheet
            open={isOpen}
            onClose={close}
            onExitComplete={handleExitComplete}
            listName={(displayedProps.listName as string) ?? "List"}
            isRestock={Boolean(displayedProps.isRestock)}
            isArchived={Boolean(displayedProps.isArchived)}
            onArchive={() => {
              close();
              archiveListMutation({
                listId: displayedProps.listId as Id<"shoppingLists">,
              }).catch((err) => {
                toast.error(`Could not archive: ${getErrorMessage(err)}`);
              });
            }}
            onUnarchive={() => {
              close();
              unarchiveListMutation({
                listId: displayedProps.listId as Id<"shoppingLists">,
              }).catch((err) => {
                toast.error(`Could not restore: ${getErrorMessage(err)}`);
              });
            }}
            onDelete={async () => {
              const listId = displayedProps.listId as Id<"shoppingLists">;
              await toast.promise(deleteListMutation({ listId }), {
                loading: "Deleting list…",
                success: "List deleted",
                error: (err) => `Could not delete: ${getErrorMessage(err)}`,
              });
              await navigateToListRoot();
            }}
          />
        ) : null}

        {displayedSheet === "new-recipe" ? (
          <NewRecipeSheet
            open={isOpen}
            onClose={close}
            onExitComplete={handleExitComplete}
            recipeId={(displayedProps.recipeId as string) ?? undefined}
            mode={(displayedProps.mode as string) ?? undefined}
          />
        ) : null}

        {displayedSheet === "push-to-list" ? (
          <PushToListSheet
            open={isOpen}
            onClose={close}
            onExitComplete={handleExitComplete}
            recipeId={(displayedProps.recipeId as string) ?? undefined}
          />
        ) : null}
      </>
    </Suspense>
  );
}
