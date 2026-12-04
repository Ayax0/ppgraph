<script setup lang="ts">
import { Building } from "@lucide/vue";

import { Button } from "@/components/ui/button";
import { useT } from "@/composables/useT";

/** Shows and hides the overview's environment card; sits in the canvas controls beside the legend. */
const open = defineModel<boolean>("open", { required: true });

const t = useT();
</script>

<template>
  <Button variant="outline" size="sm" class="text-xs" :aria-pressed="open" @click="open = !open">
    <Building />
    {{ t("inspectorEnvironment") }}
  </Button>
</template>
