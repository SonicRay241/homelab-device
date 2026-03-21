import log, { withLogging } from "./src/lib/logger";
import { safeBunFileResponse } from "./src/lib/utils";
import { getFile, lastUsage, startUsagePolling } from "./src/lib/analytics"
import { PAGE_404 } from "./src/lib/constants";
import { wakeDevice } from "./src/api/wake";
import { getDeviceStatus, tailscaleHealthCheck } from "./src/api/health-check";
import { orm } from "./src/db/schema";
import { handleSignIn, signOut, withAuth } from "./src/api/auth";

const PORT = 3000;

Bun.serve({
  port: PORT,

  routes: {
    "/": () => Response.redirect("/dashboard", 301),
    "/dashboard": withLogging(withAuth(
      () => safeBunFileResponse("./src/pages/index.html", PAGE_404), { redirect: "/sign-in" }
    )),
    "/wol": withLogging(withAuth(
      () => safeBunFileResponse("./src/pages/wol.html", PAGE_404), { redirect: "/sign-in" }
    )),
    "/proxy": withLogging(withAuth(
      () => safeBunFileResponse("./src/pages/proxy.html", PAGE_404), { redirect: "/sign-in" }
    )),
    "/sign-in": withLogging(
      () => safeBunFileResponse("./src/pages/sign-in.html", PAGE_404)
    ),


    "/auth/sign-in": {
      POST: withLogging(handleSignIn)
    },
    "/auth/sign-out": {
      POST: withLogging(withAuth((req, user, token) => {
        signOut(token)
        return new Response(JSON.stringify({ success: true }), { status: 200 })
      }))
    },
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