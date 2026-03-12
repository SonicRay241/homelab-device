import "colors"

function log(...args: any[]) {
  const timestamp = new Date().toISOString();
  const [date, time] = timestamp.split("T");
  console.log(`[${date} ${time.split(".")[0]}]`.dim, ...args);
}

function statusStr(status: number) {
  if (status >= 200 && status <= 299) {
    return `${status}`.green
  }
  if (status >= 300 && status <= 399) {
    return `${status}`.yellow
  }
  if (status >= 400 && status <= 599) {
    return `${status}`.red
  }

  return `${status}`
}

export function withLogging<T>(
  handler: (req: Request & T) => Response | Promise<Response>,
) {
  return async (req: Request & T) => {
    const pathname = new URL(req.url).pathname;

    try {
      const res = await handler(req);

      log(`${req.method}`.blue, `${pathname}`, statusStr(res.status));

      return res;
    }

    catch (err) {
      log(`${req.method}`.blue, `${pathname}`, "500".red);
      const errlines = (err as string)
      
      log(errlines)
      return new Response(err as string, { status: 500 });
    }
  };
}

export default log;