// vite.config.dev.ts
import { defineConfig, loadConfigFromFile } from "file:///workspace/app-8ihngdollx4x/node_modules/.pnpm/vite@5.4.19_@types+node@24.2.1_lightningcss@1.30.1/node_modules/vite/dist/node/index.js";
import path from "path";
import {
  makeTagger,
  injectedGuiListenerPlugin,
  injectOnErrorPlugin,
  monitorPlugin
} from "file:///workspace/app-8ihngdollx4x/node_modules/.pnpm/miaoda-sc-plugin@1.0.56_vite@5.4.19_@types+node@24.2.1_lightningcss@1.30.1_/node_modules/miaoda-sc-plugin/dist/index.js";
var __vite_injected_original_dirname = "/workspace/app-8ihngdollx4x";
var env = { command: "serve", mode: "development" };
var configFile = path.resolve(__vite_injected_original_dirname, "vite.config.ts");
var result = await loadConfigFromFile(env, configFile);
var userConfig = result?.config;
var vite_config_dev_default = defineConfig({
  ...userConfig,
  // 将 Vite 缓存目录设置为项目本地目录，避免在 /workspace/node_modules/ 下创建
  cacheDir: path.resolve(__vite_injected_original_dirname, "node_modules/.vite"),
  plugins: [
    makeTagger(),
    injectedGuiListenerPlugin({
      path: "https://miaoda-resource-static.s3cdn.medo.dev/common/v2/injected.js"
    }),
    injectOnErrorPlugin(),
    ...userConfig?.plugins || [],
    {
      name: "hmr-toggle",
      configureServer(server) {
        let hmrEnabled = true;
        const _send = server.ws.send;
        server.ws.send = (payload) => {
          if (hmrEnabled) {
            return _send.call(server.ws, payload);
          } else {
            console.log("[HMR disabled] skipped payload:", payload.type);
          }
        };
        server.middlewares.use("/innerapi/v1/sourcecode/__hmr_off", (req, res) => {
          hmrEnabled = false;
          let body = {
            status: 0,
            msg: "HMR disabled"
          };
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(body));
        });
        server.middlewares.use("/innerapi/v1/sourcecode/__hmr_on", (req, res) => {
          hmrEnabled = true;
          let body = {
            status: 0,
            msg: "HMR enabled"
          };
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(body));
        });
        server.middlewares.use("/innerapi/v1/sourcecode/__hmr_reload", (req, res) => {
          if (hmrEnabled) {
            server.ws.send({
              type: "full-reload",
              path: "*"
              // 整页刷新
            });
          }
          res.statusCode = 200;
          let body = {
            status: 0,
            msg: "Manual full reload triggered"
          };
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(body));
        });
      },
      load(id) {
        if (id === "virtual:after-update") {
          return `
        if (import.meta.hot) {
          import.meta.hot.on('vite:afterUpdate', () => {
            window.postMessage(
              {
                type: 'editor-update'
              },
              '*'
            );
          });
        }
      `;
        }
      },
      transformIndexHtml(html) {
        return {
          html,
          tags: [
            {
              tag: "script",
              attrs: {
                type: "module",
                src: "/@id/virtual:after-update"
              },
              injectTo: "body"
            }
          ]
        };
      }
    },
    ,
    monitorPlugin(
      {
        scriptSrc: "https://miaoda-resource-static.s3cdn.medo.dev/sentry/browser.sentry.min.js",
        sentryDsn: "https://e3c07b90fcb5207f333d50ac24a99d3e@sentry.miaoda.cn/233",
        environment: "undefined",
        appId: "app-8ihngdollx4x"
      }
    )
  ]
});
export {
  vite_config_dev_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcuZGV2LnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiL3dvcmtzcGFjZS9hcHAtOGlobmdkb2xseDR4XCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCIvd29ya3NwYWNlL2FwcC04aWhuZ2RvbGx4NHgvdml0ZS5jb25maWcuZGV2LnRzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy93b3Jrc3BhY2UvYXBwLThpaG5nZG9sbHg0eC92aXRlLmNvbmZpZy5kZXYudHNcIjtcbiAgICBpbXBvcnQgeyBkZWZpbmVDb25maWcsIGxvYWRDb25maWdGcm9tRmlsZSB9IGZyb20gXCJ2aXRlXCI7XG4gICAgaW1wb3J0IHR5cGUgeyBQbHVnaW4sIENvbmZpZ0VudiB9IGZyb20gXCJ2aXRlXCI7XG4gICAgaW1wb3J0IHRhaWx3aW5kY3NzIGZyb20gXCJ0YWlsd2luZGNzc1wiO1xuICAgIGltcG9ydCBhdXRvcHJlZml4ZXIgZnJvbSBcImF1dG9wcmVmaXhlclwiO1xuICAgIGltcG9ydCBmcyBmcm9tIFwiZnMvcHJvbWlzZXNcIjtcbiAgICBpbXBvcnQgcGF0aCBmcm9tIFwicGF0aFwiO1xuICAgIGltcG9ydCB7XG4gICAgICBtYWtlVGFnZ2VyLFxuICAgICAgaW5qZWN0ZWRHdWlMaXN0ZW5lclBsdWdpbixcbiAgICAgIGluamVjdE9uRXJyb3JQbHVnaW4sXG4gICAgICBtb25pdG9yUGx1Z2luXG4gICAgfSBmcm9tIFwibWlhb2RhLXNjLXBsdWdpblwiO1xuXG4gICAgY29uc3QgZW52OiBDb25maWdFbnYgPSB7IGNvbW1hbmQ6IFwic2VydmVcIiwgbW9kZTogXCJkZXZlbG9wbWVudFwiIH07XG4gICAgY29uc3QgY29uZmlnRmlsZSA9IHBhdGgucmVzb2x2ZShfX2Rpcm5hbWUsIFwidml0ZS5jb25maWcudHNcIik7XG4gICAgY29uc3QgcmVzdWx0ID0gYXdhaXQgbG9hZENvbmZpZ0Zyb21GaWxlKGVudiwgY29uZmlnRmlsZSk7XG4gICAgY29uc3QgdXNlckNvbmZpZyA9IHJlc3VsdD8uY29uZmlnO1xuXG4gICAgZXhwb3J0IGRlZmF1bHQgZGVmaW5lQ29uZmlnKHtcbiAgICAgIC4uLnVzZXJDb25maWcsXG4gICAgICAvLyBcdTVDMDYgVml0ZSBcdTdGMTNcdTVCNThcdTc2RUVcdTVGNTVcdThCQkVcdTdGNkVcdTRFM0FcdTk4NzlcdTc2RUVcdTY3MkNcdTU3MzBcdTc2RUVcdTVGNTVcdUZGMENcdTkwN0ZcdTUxNERcdTU3MjggL3dvcmtzcGFjZS9ub2RlX21vZHVsZXMvIFx1NEUwQlx1NTIxQlx1NUVGQVxuICAgICAgY2FjaGVEaXI6IHBhdGgucmVzb2x2ZShfX2Rpcm5hbWUsIFwibm9kZV9tb2R1bGVzLy52aXRlXCIpLFxuICAgICAgcGx1Z2luczogW1xuICAgICAgICBtYWtlVGFnZ2VyKCksXG4gICAgICAgIGluamVjdGVkR3VpTGlzdGVuZXJQbHVnaW4oe1xuICAgICAgICAgIHBhdGg6ICdodHRwczovL21pYW9kYS1yZXNvdXJjZS1zdGF0aWMuczNjZG4ubWVkby5kZXYvY29tbW9uL3YyL2luamVjdGVkLmpzJ1xuICAgICAgICB9KSxcbiAgICAgICAgaW5qZWN0T25FcnJvclBsdWdpbigpLFxuICAgICAgICAuLi4odXNlckNvbmZpZz8ucGx1Z2lucyB8fCBbXSksXG4gICAgICAgIFxue1xuICBuYW1lOiAnaG1yLXRvZ2dsZScsXG4gIGNvbmZpZ3VyZVNlcnZlcihzZXJ2ZXIpIHtcbiAgICBsZXQgaG1yRW5hYmxlZCA9IHRydWU7XG5cbiAgICAvLyBcdTUzMDVcdTg4QzVcdTUzOUZcdTY3NjVcdTc2ODQgc2VuZCBcdTY1QjlcdTZDRDVcbiAgICBjb25zdCBfc2VuZCA9IHNlcnZlci53cy5zZW5kO1xuICAgIHNlcnZlci53cy5zZW5kID0gKHBheWxvYWQpID0+IHtcbiAgICAgIGlmIChobXJFbmFibGVkKSB7XG4gICAgICAgIHJldHVybiBfc2VuZC5jYWxsKHNlcnZlci53cywgcGF5bG9hZCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zb2xlLmxvZygnW0hNUiBkaXNhYmxlZF0gc2tpcHBlZCBwYXlsb2FkOicsIHBheWxvYWQudHlwZSk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIC8vIFx1NjNEMFx1NEY5Qlx1NjNBNVx1NTNFM1x1NTIwN1x1NjM2MiBITVJcbiAgICBzZXJ2ZXIubWlkZGxld2FyZXMudXNlKCcvaW5uZXJhcGkvdjEvc291cmNlY29kZS9fX2htcl9vZmYnLCAocmVxLCByZXMpID0+IHtcbiAgICAgIGhtckVuYWJsZWQgPSBmYWxzZTtcbiAgICAgIGxldCBib2R5ID0ge1xuICAgICAgICAgIHN0YXR1czogMCxcbiAgICAgICAgICBtc2c6ICdITVIgZGlzYWJsZWQnXG4gICAgICB9O1xuICAgICAgcmVzLnNldEhlYWRlcignQ29udGVudC1UeXBlJywgJ2FwcGxpY2F0aW9uL2pzb24nKTtcbiAgICAgIHJlcy5lbmQoSlNPTi5zdHJpbmdpZnkoYm9keSkpO1xuICAgIH0pO1xuXG4gICAgc2VydmVyLm1pZGRsZXdhcmVzLnVzZSgnL2lubmVyYXBpL3YxL3NvdXJjZWNvZGUvX19obXJfb24nLCAocmVxLCByZXMpID0+IHtcbiAgICAgIGhtckVuYWJsZWQgPSB0cnVlO1xuICAgICAgbGV0IGJvZHkgPSB7XG4gICAgICAgICAgc3RhdHVzOiAwLFxuICAgICAgICAgIG1zZzogJ0hNUiBlbmFibGVkJ1xuICAgICAgfTtcbiAgICAgIHJlcy5zZXRIZWFkZXIoJ0NvbnRlbnQtVHlwZScsICdhcHBsaWNhdGlvbi9qc29uJyk7XG4gICAgICByZXMuZW5kKEpTT04uc3RyaW5naWZ5KGJvZHkpKTtcbiAgICB9KTtcblxuICAgIC8vIFx1NkNFOFx1NTE4Q1x1NEUwMFx1NEUyQSBIVFRQIEFQSVx1RkYwQ1x1NzUyOFx1Njc2NVx1NjI0Qlx1NTJBOFx1ODlFNlx1NTNEMVx1NEUwMFx1NkIyMVx1NjU3NFx1NEY1M1x1NTIzN1x1NjVCMFxuICAgIHNlcnZlci5taWRkbGV3YXJlcy51c2UoJy9pbm5lcmFwaS92MS9zb3VyY2Vjb2RlL19faG1yX3JlbG9hZCcsIChyZXEsIHJlcykgPT4ge1xuICAgICAgaWYgKGhtckVuYWJsZWQpIHtcbiAgICAgICAgc2VydmVyLndzLnNlbmQoe1xuICAgICAgICAgIHR5cGU6ICdmdWxsLXJlbG9hZCcsXG4gICAgICAgICAgcGF0aDogJyonLCAvLyBcdTY1NzRcdTk4NzVcdTUyMzdcdTY1QjBcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICByZXMuc3RhdHVzQ29kZSA9IDIwMDtcbiAgICAgIGxldCBib2R5ID0ge1xuICAgICAgICAgIHN0YXR1czogMCxcbiAgICAgICAgICBtc2c6ICdNYW51YWwgZnVsbCByZWxvYWQgdHJpZ2dlcmVkJ1xuICAgICAgfTtcbiAgICAgIHJlcy5zZXRIZWFkZXIoJ0NvbnRlbnQtVHlwZScsICdhcHBsaWNhdGlvbi9qc29uJyk7XG4gICAgICByZXMuZW5kKEpTT04uc3RyaW5naWZ5KGJvZHkpKTtcbiAgICB9KTtcbiAgfSxcbiAgbG9hZChpZCkge1xuICAgIGlmIChpZCA9PT0gJ3ZpcnR1YWw6YWZ0ZXItdXBkYXRlJykge1xuICAgICAgcmV0dXJuIGBcbiAgICAgICAgaWYgKGltcG9ydC5tZXRhLmhvdCkge1xuICAgICAgICAgIGltcG9ydC5tZXRhLmhvdC5vbigndml0ZTphZnRlclVwZGF0ZScsICgpID0+IHtcbiAgICAgICAgICAgIHdpbmRvdy5wb3N0TWVzc2FnZShcbiAgICAgICAgICAgICAge1xuICAgICAgICAgICAgICAgIHR5cGU6ICdlZGl0b3ItdXBkYXRlJ1xuICAgICAgICAgICAgICB9LFxuICAgICAgICAgICAgICAnKidcbiAgICAgICAgICAgICk7XG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIGA7XG4gICAgfVxuICB9LFxuICB0cmFuc2Zvcm1JbmRleEh0bWwoaHRtbCkge1xuICAgIHJldHVybiB7XG4gICAgICBodG1sLFxuICAgICAgdGFnczogW1xuICAgICAgICB7XG4gICAgICAgICAgdGFnOiAnc2NyaXB0JyxcbiAgICAgICAgICBhdHRyczoge1xuICAgICAgICAgICAgdHlwZTogJ21vZHVsZScsXG4gICAgICAgICAgICBzcmM6ICcvQGlkL3ZpcnR1YWw6YWZ0ZXItdXBkYXRlJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAgaW5qZWN0VG86ICdib2R5J1xuICAgICAgICB9XG4gICAgICBdXG4gICAgfTtcbiAgfVxufSxcbixcbiAgICAgICAgbW9uaXRvclBsdWdpbihcbiAgICAgICAgICB7XG4gICAgICAgICAgICBzY3JpcHRTcmM6ICdodHRwczovL21pYW9kYS1yZXNvdXJjZS1zdGF0aWMuczNjZG4ubWVkby5kZXYvc2VudHJ5L2Jyb3dzZXIuc2VudHJ5Lm1pbi5qcycsXG4gICAgICAgICAgICBzZW50cnlEc246ICdodHRwczovL2UzYzA3YjkwZmNiNTIwN2YzMzNkNTBhYzI0YTk5ZDNlQHNlbnRyeS5taWFvZGEuY24vMjMzJyxcbiAgICAgICAgICAgIGVudmlyb25tZW50OiAndW5kZWZpbmVkJyxcbiAgICAgICAgICAgIGFwcElkOiAnYXBwLThpaG5nZG9sbHg0eCdcbiAgICAgICAgICB9XG4gICAgICAgIClcbiAgICAgIF1cbiAgICB9KTtcbiAgICAiXSwKICAibWFwcGluZ3MiOiAiO0FBQ0ksU0FBUyxjQUFjLDBCQUEwQjtBQUtqRCxPQUFPLFVBQVU7QUFDakI7QUFBQSxFQUNFO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsT0FDSztBQVpYLElBQU0sbUNBQW1DO0FBY3JDLElBQU0sTUFBaUIsRUFBRSxTQUFTLFNBQVMsTUFBTSxjQUFjO0FBQy9ELElBQU0sYUFBYSxLQUFLLFFBQVEsa0NBQVcsZ0JBQWdCO0FBQzNELElBQU0sU0FBUyxNQUFNLG1CQUFtQixLQUFLLFVBQVU7QUFDdkQsSUFBTSxhQUFhLFFBQVE7QUFFM0IsSUFBTywwQkFBUSxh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
