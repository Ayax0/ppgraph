import { createGlobalState, useEventListener } from "@vueuse/core";
import { ref } from "vue";

/** Whether the reader's keyboard says ⌘ rather than Ctrl; decides the shortcut and its label. */
export const isApplePlatform =
  typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent);

/**
 * Whether the search palette is open. One state for the whole app: the topbar trigger opens it,
 * the palette closes it, and Ctrl K (⌘K on a Mac) toggles it from anywhere.
 */
export const useSearchPalette = createGlobalState(() => {
  const isOpen = ref(false);

  useEventListener(window, "keydown", (event) => {
    const modifier = isApplePlatform ? event.metaKey : event.ctrlKey;
    if (!modifier || event.key.toLowerCase() !== "k") return;
    event.preventDefault();
    isOpen.value = !isOpen.value;
  });

  return { isOpen };
});
