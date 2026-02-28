import log, { withLogging } from "./src/lib/logger";
import { getFile, getUsage, safeBunFileResponse } from "./src/lib/utils";
import { PAGE_404 } from "./src/lib/constants";
import { initDB } from "./src/lib/db";
import { defineTable, t } from "./src/lib/orm/schema-builder";
import { wakeDevice } from "./src/api/wake";
import { getDeviceStatus, tailscaleHealthCheck } from "./src/api/health-check";

export const orm = initDB({
  devices: defineTable({
    id: t.integer({ primaryKey: true, autoIncrement: true }),
    name: t.text({ notNull: true }),
    ip: t.text({ notNull: true }),
    macAddress: t.text(),
  })
})

const PORT = 3000;

Bun.serve({
  port: PORT,

  routes: {
    "/": () => Response.redirect("/dashboard", 301),
    "/dashboard": withLogging(() => safeBunFileResponse("./src/pages/index.html", PAGE_404)),
    "/wol": withLogging(() => safeBunFileResponse("./src/pages/wol.html", PAGE_404)),
    "/proxy": withLogging(() => safeBunFileResponse("./src/pages/proxy.html", PAGE_404)),

    "/wake/:deviceId": {
      POST: withLogging(req => wakeDevice(+req.params.deviceId))
    },

    "/health-check/tailscale": withLogging(tailscaleHealthCheck),
    "/health-check/ip/:deviceId": withLogging(async req => getDeviceStatus(+req.params.deviceId)),

    "/usage": withLogging(async () => new Response(JSON.stringify(await getUsage()))),

    "/favicon.ico": () => safeBunFileResponse(`./src/assets/favicon.ico`),

    "/assets/*": getFile(),
    "/components/*": getFile(),
  },

  fetch: withLogging(() => new Response(PAGE_404, { status: 404 }))
});

log(`Server running on http://localhost:${PORT}`);