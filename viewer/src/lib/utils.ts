import { createCn } from "cn/config";

/**
 * shadcn's `cn`, taught the type scale in styles/tokens.css ("Custom themes" in the cn README).
 * Unknown `text-*` names count as colours, so without this `text-body text-muted-foreground` would
 * drop the size. Every component imports it from here, shadcn's included (ESLint enforces it); a
 * test checks the list against tokens.css.
 */
export const cn = createCn({
  extend: {
    theme: {
      text: [
        "micro",
        "caption-xs",
        "caption-sm",
        "caption",
        "body-sm",
        "body",
        "body-lg",
        "heading",
        "title",
      ],
    },
  },
});
