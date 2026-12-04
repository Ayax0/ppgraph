import type { VariantProps } from "class-variance-authority";

import { cva } from "class-variance-authority";

export { default as KeyValueList } from "./KeyValueList.vue";
export { default as KeyValueItem } from "./KeyValueItem.vue";

/** A definition list: labels in a fixed column, values wrap anywhere (ids, URLs). */
export const keyValueListVariants = cva("m-0 grid items-baseline gap-x-3 gap-y-1.75 text-body-sm", {
  variants: {
    labelWidth: {
      narrow: "grid-cols-[96px_minmax(0,1fr)]",
      default: "grid-cols-[128px_minmax(0,1fr)]",
    },
  },
  defaultVariants: { labelWidth: "default" },
});

export type KeyValueListVariants = VariantProps<typeof keyValueListVariants>;
