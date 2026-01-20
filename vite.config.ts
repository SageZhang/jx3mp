import { defineConfig } from "vite";
import uni from "@dcloudio/vite-plugin-uni";
import { UnifiedViteWeappTailwindcssPlugin as uvwt } from "weapp-tailwindcss/vite";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    uni(),
    uvwt({
        rem2rpx: true,
        disabled: process.env.UNI_PLATFORM !== 'mp-weixin'
    })
  ],
});
