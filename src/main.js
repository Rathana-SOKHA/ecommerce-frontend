import { createApp } from "vue";
import { createPinia } from "pinia";

import App from "./App.vue";
import router from "./router";
import scrollReveal from "./directives/scrollReveal";

createApp(App)
  .directive("scroll-reveal", scrollReveal)
  .use(createPinia())
  .use(router)
  .mount("#app");