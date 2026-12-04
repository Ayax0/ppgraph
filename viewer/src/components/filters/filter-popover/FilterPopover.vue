<script setup lang="ts">
import { ListFilter } from "@lucide/vue";

import { PopoverContent, PopoverTrigger, Popover } from "@/components/ui/popover";
import { useFilters } from "@/composables/useFilters";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useT } from "@/composables/useT";

import FilterPanel from "./FilterPanel.vue";

/** Open state; pages leave it alone, the dev bench opens it. */
const isOpen = defineModel<boolean>("open", { default: false });

const t = useT();
const { activeCount } = useFilters();
</script>

<template>
  <Popover v-model:open="isOpen">
    <PopoverTrigger as-child>
      <Button variant="outline" size="sm" class="px-3">
        <ListFilter />
        {{ t("uiFilters") }}
        <template v-if="activeCount">
          <Badge size="sm" class="min-w-4.5 tabular-nums" aria-hidden="true">
            {{ activeCount }}
          </Badge>
          <span class="sr-only">{{ t("filtersActive", { count: activeCount }) }}</span>
        </template>
      </Button>
    </PopoverTrigger>
    <PopoverContent align="end" :side-offset="6" class="w-85 gap-0 rounded-lg p-1.5">
      <FilterPanel />
    </PopoverContent>
  </Popover>
</template>
