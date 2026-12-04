import type { de } from "../de";

import { inspector } from "./inspector";
import { relations } from "./relations";
import { findings } from "./findings";
import { filters } from "./filters";
import { common } from "./common";
import { impact } from "./impact";
import { search } from "./search";
import { graph } from "./graph";
import { shell } from "./shell";

export const en: Record<keyof typeof de, string> = {
  ...common,
  ...shell,
  ...graph,
  ...inspector,
  ...impact,
  ...findings,
  ...relations,
  ...search,
  ...filters,
};
