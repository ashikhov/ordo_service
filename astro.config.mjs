// @ts-check
import { defineConfig } from "astro/config";
import { visualizer } from "rollup-plugin-visualizer";
import bundleAnalyzer from "vite-bundle-analyzer";
import viteCompression from "vite-plugin-compression";
import svgo from "vite-plugin-svgo";

export default defineConfig({
  output: "static",
  vite: {
    css: {
      postcss: './postcss.config.js',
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
