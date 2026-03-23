import { orm } from "../db/schema";
import log from "../lib/logger";
import { parseBody } from "../lib/utils";

export function signIn(username: string, password: string) {
  const user = orm.findOne("users", {
    where: {
      username,
    },
  });

  if (!user || !Bun.password.verifySync(password, user.passwordHash)) {
    return null;
  }

  const token = Bun.randomUUIDv7();

  orm.insert("sessions", {
    id: token,
    userId: user.id,
  });

  return token;
}

export function signOut(token: string) {
  const session = orm.findOne("sessions", {
    where: {
      id: token
    }
  })

  if (!session) return false

  orm.delete("sessions", {
    where: {
      id: token,
    },
  });

  return true
}

export function getAuthUser(token: string) {
  const session = orm.findOne("sessions", {
    where: {
      id: token,
    },
  });

  if (!session) {
    return null;
  }

  const userData = orm.findOne("users", {
    where: {
      id: session.userId,
    },
  }) as {
    id: string;
    passwordHash: string;
    username: string;
  };

  if (!userData) {
    signOut(token);

    return null;
  }

  const {passwordHash, ...user} = userData

  return user;

}

export function withAuth(
  handler: (
    req: Request,
    opts: {
      user: { id: string; username: string; },
      token: string
    }
  ) => Response | Promise<Response>,
  opts?: {
    redirect?: string;
  }
) {
  return async (req: Request): Promise<Response> => {
    const cookie = req.headers.get("Cookie");
    const token = cookie?.split("; ").find(row => row.startsWith("session="))?.split("=")[1];

    if (!token) {
      if (opts?.redirect) {
        return Response.redirect(opts.redirect, 302);
      }

      return new Response(JSON.stringify({ error: "Unauthorized", code: "AUTH_REQUIRED" }), { 
        status: 401,
        headers: { "Content-Type": "application/json" }
      });
    }

    const user = getAuthUser(token);
    if (!user) {
      if (opts?.redirect) {
        return Response.redirect(opts.redirect, 302);
      }
      return new Response(JSON.stringify({ error: "Invalid Session", code: "SESSION_EXPIRED" }), { 
        status: 403,
        headers: { "Content-Type": "application/json" }
      });
    }

    return handler(req, { user, token });
  };
}

export async function handleSignIn(req: Request) {
  const { username, password } = await parseBody<{
    username: string;
    password: string;
  }>(req)
  
  const token = signIn(username, password);

  if (!token) {
    return new Response("Invalid credentials", { status: 401 });
  }

  const response = new Response(JSON.stringify({ success: true }), {
    headers: {
      "Content-Type": "application/json",
      "Location": "/dashboard"
    },
    status: 302
  });

  response.headers.set(
    "Set-Cookie",
    `session=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${60 * 60 * 24 * 7}` 
  );

  return response;
}

export async function handleSignOut(
  req: Request,
  opts: {
    user: {
        id: string;
        username: string;
    };
    token: string;
}) {
  const valid = signOut(opts.token)

  if (!valid) return new Response("Invalid token", { status: 401 });

  const response = new Response(JSON.stringify({ success: true }), {
    headers: {
      "Content-Type": "application/json",
      "Location": "/sign-in"
    },
    status: 302
  });

  response.headers.set(
    "Set-Cookie",
    "session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0"
  );

  return response;
}