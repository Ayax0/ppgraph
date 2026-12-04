<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  /** A catalogue value, already worded: `**…**` marks emphasis, `{name}` takes a value. */
  text: string;
  /** Filled in after the markup is read, so a node label can never turn into emphasis. */
  values?: Record<string, number | string>;
}>();

interface Part {
  text: string;
  isStrong: boolean;
}

const parts = computed(() => {
  const list: Part[] = [];
  let isStrong = false;
  for (const token of props.text.split(/(\*\*|\{\w+\})/)) {
    if (token === "**") {
      isStrong = !isStrong;
      continue;
    }
    const name = /^\{(\w+)\}$/.exec(token)?.[1];
    const text = name === undefined ? token : String(props.values?.[name] ?? token);
    if (text) list.push({ text, isStrong });
  }
  return list;
});
</script>

<template>
  <span
    ><template v-for="(part, index) in parts" :key="index"
      ><strong v-if="part.isStrong" class="font-semibold">{{ part.text }}</strong
      ><template v-else>{{ part.text }}</template></template
    ></span
  >
</template>
