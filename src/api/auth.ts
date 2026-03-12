import { orm } from "../db/schema";

export function signIn(username: string, password: string) {
  const user = orm.findOne("users", {
    where: {
      username,
    },
  });

  const passwordHash = Bun.password.hashSync(password);

  if (!user || user.passwordHash !== passwordHash) {
    return false;
  }

  const token = Bun.randomUUIDv7();

  orm.insert("sessions", {
    id: token,
    userId: user.id,
  });

  return token;
}

export function signOut(token: string) {
  orm.delete("sessions", {
    where: {
      id: token,
    },
  });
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
    user: { id: string; username: string; },
    token: string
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

    return handler(req, user, token);
  };
}

export async function handleSignIn(req: Request) {
  const { username, password } = await req.json() as {
    username: string;
    password: string;
  };
  
  const token = signIn(username, password);

  if (!token) {
    return new Response("Invalid credentials", { status: 401 });
  }

  const response = new Response(JSON.stringify({ success: true }), {
    headers: { "Content-Type": "application/json" },
  });

  response.headers.set(
    "Set-Cookie",
    `session=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${60 * 60 * 24 * 7}` 
  );

  return response;
}