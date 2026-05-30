// @ts-check
import { defineConfig, passthroughImageService } from "astro/config";
import node from "@astrojs/node";
import { visualizer } from "rollup-plugin-visualizer";
import bundleAnalyzer from "vite-bundle-analyzer";
import viteCompression from "vite-plugin-compression";
import svgo from "vite-plugin-svgo";

const isDockerBuild = process.env.ASTRO_DOCKER === "1" || process.env.DOCKER_BUILD === "1";

const commonConfig = {
  output: "server",
  adapter: node({ mode: "standalone" }),

  /** Иначе в dev подгружается entrypoint.js тулбара → 504 Outdated Optimize Dep и ошибка import в консоли. */
  devToolbar: {
    enabled: false,
  },
};

const svgoPlugin = svgo({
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
});

const dockerMinimalConfig = () =>
  defineConfig({
    ...commonConfig,
    image: {
      service: passthroughImageService(),
    },
    vite: {
      css: {
        postcss: "./postcss.config.js",
      },
      ssr: {
        external: ["better-sqlite3", "bcryptjs"],
      },
      plugins: [svgoPlugin],
      build: {
        minify: false,
        sourcemap: false,
        chunkSizeWarningLimit: 5000,
      },
    },
  });

const fullConfig = () =>
  defineConfig({
    ...commonConfig,
    vite: {
      css: {
        postcss: "./postcss.config.js",
      },
      plugins: [
        svgoPlugin,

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

export default isDockerBuild ? dockerMinimalConfig() : fullConfig();
