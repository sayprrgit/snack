import { bindings, defineConfig, triggers } from "cf/config";

export default defineConfig({
  worker: {
    name: "snack-ti-payet",
    compatibilityDate: "2026-12-16",
    entrypoint: "worker/index.ts",
    assets: {
      notFoundHandling: "single-page-application",
      runWorkerFirst: ["/api/*"],
    },
    triggers: [triggers.scheduled({ schedule: "0 2 * * *" })],
    env: {
      DB: bindings.d1({
        name: "ti-payet-db",
        id: "1660bc37-a0e3-45c7-9dcf-6dee3e4f94dc",
        jurisdiction: "eu",
      }),
    },
  },
});
