<script setup lang="ts">
import { ArrowRight, ArrowLeft } from "@lucide/vue";

import { useNavigation } from "@/composables/useNavigation";
import { Button } from "@/components/ui/button";
import { useT } from "@/composables/useT";

const t = useT();
const { canGoForward, canGoBack, forward, back } = useNavigation();
</script>

<template>
  <div class="flex gap-0.5">
    <Button
      variant="ghost"
      size="icon-sm"
      class="size-7"
      :disabled="!canGoBack"
      :aria-label="t('shellBack')"
      :title="t('shellBack')"
      @click="back"
    >
      <ArrowLeft />
    </Button>
    <Button
      variant="ghost"
      size="icon-sm"
      class="size-7"
      :disabled="!canGoForward"
      :aria-label="t('shellForward')"
      :title="t('shellForward')"
      @click="forward"
    >
      <ArrowRight />
    </Button>
  </div>
</template>
