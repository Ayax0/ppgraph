import type { TranslationKey } from "@/composables/useT";

export { default as AnswerHeading } from "./AnswerHeading.vue";
export { default as AnswerCard } from "./AnswerCard.vue";
export { default as FactLine } from "./FactLine.vue";

/** One clause of a FactLine: a catalogue value chosen by `count` ("triggert **{count} Flows**"). */
export interface Fact {
  key: TranslationKey;
  count?: number;
}
