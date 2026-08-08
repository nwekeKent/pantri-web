import { useEffect, useRef } from "react";
import { useRouter } from "@tanstack/react-router";
import { Dialog as DialogPrimitive } from "radix-ui";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/ui/icon";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { cn } from "@/lib/utils";
import { useGlobalSearch } from "./use-global-search";
import type { GlobalSearchResult, GlobalSearchResultType } from "./use-global-search";

export function GlobalSearchDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const { query, setQuery, groups, hasQuery, isLoading } = useGlobalSearch(open);
  const resultCount = groups.reduce((count, group) => count + group.results.length, 0);

  useEffect(() => {
    if (!open) return;
    window.setTimeout(() => inputRef.current?.focus(), 0);
  }, [open]);

  const handleSelect = async (result: GlobalSearchResult) => {
    onOpenChange(false);
    setQuery("");
    await router.navigate({ href: result.href });
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) setQuery("");
    onOpenChange(nextOpen);
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={handleOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm motion-reduce:animate-none motion-reduce:transition-none data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
        <DialogPrimitive.Content className="fixed left-1/2 top-[calc(4.5rem+env(safe-area-inset-top))] z-50 w-[calc(100vw-2rem)] max-w-xl -translate-x-1/2 rounded-lg border border-border bg-card shadow-2xl outline-none motion-reduce:animate-none motion-reduce:transition-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 md:top-[calc(6rem+env(safe-area-inset-top))]">
          <DialogPrimitive.Title className="sr-only">Global search</DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">
            Search pantry items, recipes, and shopping list items.
          </DialogPrimitive.Description>

          <div className="border-b border-border p-3">
            <InputGroup className="border-0 bg-background/60 shadow-none">
              <InputGroupAddon align="inline-start">
                <Icon icon={Search01Icon} size={16} />
              </InputGroupAddon>
              <InputGroupInput
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search pantry, recipes, lists..."
              />
            </InputGroup>
          </div>

          <div className="max-h-[min(32rem,calc(var(--app-viewport-height)-10rem))] overflow-y-auto p-2">
            {!hasQuery ? (
              <SearchState title="Search your household pantry" description="Find pantry items, recipes, and shopping list items." />
            ) : isLoading ? (
              <SearchState title="Searching your household..." />
            ) : resultCount === 0 ? (
              <SearchState title="No results found" description="Try searching for an item, recipe, or list item." />
            ) : (
              <div className="flex flex-col gap-3">
                {groups.map((group) =>
                  group.results.length ? (
                    <section key={group.label} className="flex flex-col gap-1">
                      <h3 className="px-2 py-1 text-xs font-medium uppercase tracking-wider text-para">
                        {group.label}
                      </h3>
                      <div className="flex flex-col gap-1">
                        {group.results.map((result) => (
                          <button
                            key={`${result.type}-${result.id}`}
                            type="button"
                            className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                            onClick={() => void handleSelect(result)}
                          >
                            <ResultIcon type={result.type} />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium text-foreground">
                                {result.title}
                              </span>
                              <span className="mt-0.5 block truncate text-xs text-para">
                                {result.subtitle}
                              </span>
                            </span>
                          </button>
                        ))}
                      </div>
                    </section>
                  ) : null,
                )}
              </div>
            )}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

function SearchState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center px-6 text-center">
      <p className="text-sm font-medium text-foreground">{title}</p>
      {description ? <p className="mt-1 text-sm text-para">{description}</p> : null}
    </div>
  );
}

function ResultIcon({ type }: { type: GlobalSearchResultType }) {
  return (
    <span
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-lg border text-sm",
        type === "pantryItem" && "border-primary/20 bg-primary/10 text-primary",
        type === "recipe" && "border-amber-500/20 bg-amber-500/10 text-amber-500",
        type === "shoppingListItem" && "border-sky-500/20 bg-sky-500/10 text-sky-500",
      )}
    >
      {type === "pantryItem" ? "P" : type === "recipe" ? "R" : "L"}
    </span>
  );
}
