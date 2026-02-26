import log from "./logger";

type HandlerContext = {
  req: Request;
  params: Record<string, string>;
};

type RouteHandler = (ctx: HandlerContext) => Response | Promise<Response>;

type CompiledRoute = {
  pattern: string;
  regex: RegExp;
  paramNames: string[];
  handler: RouteHandler;
};

class Router {
  private routes: CompiledRoute[] = [];

  addRoute(path: string, handler: RouteHandler) {
    const paramNames: string[] = [];

    // Convert Next.js style -> regex
    const regexPath = path
      .replace(/\//g, "\\/")
      .replace(/\[([^\]]+)\]/g, (_, paramName) => {
        paramNames.push(paramName);
        return "([^\\/]+)";
      });

    const regex = new RegExp(`^${regexPath}$`);

    this.routes.push({
      pattern: path,
      regex,
      paramNames,
      handler,
    });
  }

  async handleRequest(req: Request): Promise<Response> {
    const url = new URL(req.url);
    const pathname = url.pathname;

    for (const route of this.routes) {
      const match = pathname.match(route.regex);

      if (!match) continue;

      const params: Record<string, string> = {};

      route.paramNames.forEach((name, i) => {
        params[name] = match[i + 1];
      });

			
      const response = await route.handler({
				req,
        params,
      });
			
			// Log connection and http response status
      log(`${req.method} ${pathname} ${response.status}`);
      return response;
    }

		log(`${req.method} ${pathname} 404`);
    return new Response("Not Found", { status: 404 });
  }
}

export default Router;