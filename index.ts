import log from "./src/logger";
import router from "./src/server";

const PORT = 3000;

Bun.serve({
  port: PORT,

  async fetch(req) {
    const routerResponse = await router.handleRequest(req);
    return routerResponse
  },
});

log(`Server running on http://localhost:${PORT}`);