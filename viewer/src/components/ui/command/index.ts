import type { VariantProps } from "class-variance-authority";
import type { Ref } from "vue";

import { cva } from "class-variance-authority";
import { createContext } from "reka-ui";

export { default as CommandSeparator } from "./CommandSeparator.vue";
export { default as CommandShortcut } from "./CommandShortcut.vue";
export { default as CommandDialog } from "./CommandDialog.vue";
export { default as CommandEmpty } from "./CommandEmpty.vue";
export { default as CommandGroup } from "./CommandGroup.vue";
export { default as CommandInput } from "./CommandInput.vue";
export { default as CommandItem } from "./CommandItem.vue";
export { default as CommandList } from "./CommandList.vue";
export { default as Command } from "./Command.vue";

/**
 * The listbox the command is built on: which item is highlighted, `highlightFirstItem()`. For
 * content rendered inside a Command that needs more than its items' `select`.
 */
export { injectListboxRootContext } from "reka-ui";

export const commandInputVariants = cva(
  "outline-hidden disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "w-full text-sm",
        // No frame and no icon: the caller's search bar provides them.
        bare: "min-w-0 flex-1 bg-transparent placeholder:text-muted-foreground",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export type CommandInputVariants = VariantProps<typeof commandInputVariants>;

export const [useCommand, provideCommandContext] = createContext<{
  allItems: Ref<Map<string, string>>;
  allGroups: Ref<Map<string, Set<string>>>;
  filterState: {
    search: string;
    filtered: { count: number; items: Map<string, number>; groups: Set<string> };
  };
}>("Command");

export const [useCommandGroup, provideCommandGroupContext] = createContext<{
  id?: string;
}>("CommandGroup");
