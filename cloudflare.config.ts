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
        id: "00000000-0000-0000-0000-000000000000",
        jurisdiction: "eu",
      }),
      ACCESS_TEAM_DOMAIN: bindings.text(""),
      ACCESS_AUD: bindings.text(""),
      ADMIN_EMAIL: bindings.text(""),
    },
  },
});
