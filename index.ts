import log, { withLogging } from "./src/lib/logger";
import { Database } from "bun:sqlite"
import { safeBunFileResponse } from "./src/lib/utils";
import { getFile, getUsage, lastUsage, startUsagePolling } from "./src/lib/analytics"
import { PAGE_404 } from "./src/lib/constants";
import { initDB } from "./src/lib/db";
import { defineTable, t } from "./src/lib/orm/schema-builder";
import { wakeDevice } from "./src/api/wake";
import { getDeviceStatus, tailscaleHealthCheck } from "./src/api/health-check";

export const orm = initDB({
  devices: defineTable({
    id: t.text({ primaryKey: true }),
    name: t.text({ notNull: true }),
    ip: t.text({ notNull: true }),
    macAddress: t.text(),
  }),
  usage: defineTable({
    timestamp: t.integer({ primaryKey: true, notNull: true }),
    cpu: t.real({ notNull: true }),
    memory: t.real({ notNull: true }),
    swap: t.real({ notNull: true }),
  })
}, new Database("db.sqlite"))

const PORT = 3000;

Bun.serve({
  port: PORT,

  routes: {
    "/": () => Response.redirect("/dashboard", 301),
    "/dashboard": withLogging(() => safeBunFileResponse("./src/pages/index.html", PAGE_404)),
    "/wol": withLogging(() => safeBunFileResponse("./src/pages/wol.html", PAGE_404)),
    "/proxy": withLogging(() => safeBunFileResponse("./src/pages/proxy.html", PAGE_404)),

    "/api/wake/:deviceId": {
      POST: withLogging(req => wakeDevice(+req.params.deviceId))
    },

    "/api/health-check/tailscale": withLogging(tailscaleHealthCheck),
    "/api/health-check/id/:deviceId": withLogging(async req => getDeviceStatus(+req.params.deviceId)),

    "/api/usage": withLogging(async () => new Response(JSON.stringify(lastUsage))),

    "/favicon.ico": () => safeBunFileResponse(`./src/assets/favicon.ico`),

    "/assets/*": getFile(),
    "/components/*": getFile(),
  },

  fetch: withLogging(() => new Response(PAGE_404, { status: 404 }))
});

log(`Server running on http://localhost:${PORT}`);
startUsagePolling(orm)