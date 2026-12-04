import { inspector } from "./inspector";
import { relations } from "./relations";
import { findings } from "./findings";
import { filters } from "./filters";
import { common } from "./common";
import { impact } from "./impact";
import { search } from "./search";
import { graph } from "./graph";
import { shell } from "./shell";

/** The German viewer catalogue: the reference whose keys every other language must provide. */
export const de = {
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
