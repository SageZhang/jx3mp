import { createSSRApp } from "vue";
import App from "./App.vue";
import { createPinia } from "pinia";
import { setupErrorHandler } from "./utils/errorHandler";

// 设置全局错误处理
setupErrorHandler();

export function createApp() {
  const app = createSSRApp(App);
  const pinia = createPinia();
  app.use(pinia);
  
  // 设置Vue错误处理
  app.config.errorHandler = (err, instance, info) => {
    console.error('Vue错误:', err, info);
  };
  
  return {
    app,
    pinia
  };
}
