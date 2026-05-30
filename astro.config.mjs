// @ts-check
import { defineConfig } from "astro/config";
import node from "@astrojs/node";
import { visualizer } from "rollup-plugin-visualizer";
import bundleAnalyzer from "vite-bundle-analyzer";
import viteCompression from "vite-plugin-compression";
import svgo from "vite-plugin-svgo";

export default defineConfig({
  output: "server",
  adapter: node({ mode: "standalone" }),

  /** Иначе в dev подгружается entrypoint.js тулбара → 504 Outdated Optimize Dep и ошибка import в консоли. */
  devToolbar: {
    enabled: false,
  },

  vite: {
    css: {
      postcss: "./postcss.config.js",
    },
    plugins: [
      svgo({
        plugins: [
          {
            name: "preset-default",
            params: {
              overrides: {
                removeViewBox: false,
                removeUselessStrokeAndFill: false,
                removeTitle: false,
                removeDesc: false,
              },
            },
          },
        ],
      }),

      viteCompression({
        algorithm: "gzip",
        ext: ".gz",
        threshold: 1024,
      }),

      visualizer({
        filename: "dist/bundle-analysis.html",
        open: false,
        gzipSize: true,
        brotliSize: true,
      }),

      bundleAnalyzer({
        analyzerMode: "static",
        openAnalyzer: false,
      }),
    ],

    build: {
      minify: "terser",
      terserOptions: {
        compress: {
          drop_console: true,
          drop_debugger: true,
        },
      },
    },
  },
});
