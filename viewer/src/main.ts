import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";

import "./styles/main.css";

import { createApp } from "vue";

import { router } from "./router";
import App from "./App.vue";

createApp(App).use(router).mount("#app");
