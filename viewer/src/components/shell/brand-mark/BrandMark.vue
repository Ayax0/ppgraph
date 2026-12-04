<script setup lang="ts">
import type { HTMLAttributes } from "vue";

import { Network } from "@lucide/vue";

import { useGraph } from "@/composables/useGraph";
import { useT } from "@/composables/useT";
import { cn } from "@/lib/utils";

const props = defineProps<{
  class?: HTMLAttributes["class"];
}>();

const { graph, brand } = useGraph();
const t = useT();

const environment = t("shellEnvironment", {
  tenant: graph.tenant,
  environment: graph.environment.name ?? graph.environment.environmentId,
});
const scope = graph.scope?.length ? t("shellScope", { solutions: graph.scope.join(", ") }) : null;
</script>

<template>
  <!--
    Branded: the customer's logo and title, and the generic title drops to the line below.
    Otherwise the ppgraph mark with the environment. A report narrowed to solutions names them
    beneath. In the collapsed rail only the tile shows; the text stays for screen readers.
  -->
  <div :class="cn('flex min-w-0 items-center gap-2.5', props.class)">
    <img
      v-if="brand.logo"
      :src="brand.logo"
      alt=""
      class="size-8 shrink-0 rounded-lg object-contain"
    />
    <span
      v-else
      class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand text-brand-foreground"
      aria-hidden="true"
    >
      <Network class="size-4.25" />
    </span>
    <div class="min-w-0 group-data-[collapsible=icon]:sr-only">
      <div class="truncate text-body-lg leading-4.5 font-semibold">
        {{ brand.title ?? t("uiTitle") }}
      </div>
      <div class="truncate text-xs leading-4 text-muted-foreground">
        {{ brand.title ? t("uiTitle") : environment }}
      </div>
      <div v-if="scope" class="truncate text-xs leading-4 text-muted-foreground">
        {{ scope }}
      </div>
    </div>
  </div>
</template>
