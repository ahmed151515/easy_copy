import { compare } from "npm:bcrypt-ts";
import { type SupabaseContext } from "jsr:@supabase/server";
import { logError } from "./logger.ts";
import { jwtVerify, SignJWT } from "jsr:@panva/jose";

import { jwtinfo } from "./jwtinfo.ts";

export async function checkSessionAuth(
  req: Request,
  ctx: SupabaseContext,
): Promise<
  { session?: any; authorized: boolean; error?: string; status?: number }
> {
  const token = req.headers.get("x-token");

  if (!token) {
    await logError(ctx, "auth", "checkSessionAuth", "Missing token", {
      message: "Header x-token is missing",
    });
    return { authorized: false, error: "Missing token.", status: 400 };
  }
  let session_name;
  try {
    const secret = new TextEncoder().encode(Deno.env.get("jwt_secret"));
    const { payload, protectedHeader } = await jwtVerify(token, secret, {
      issuer: jwtinfo.issuer,
      audience: jwtinfo.audience,
      algorithms: [jwtinfo.algorithm],
      requiredClaims: ["session_name"],
    });
    session_name = payload.session_name;
  } catch (error) {
    await logError(ctx, "auth", "checkSessionAuth", "Invalid token", {
      message: "Invalid token",
      error: error,
    });
    return { authorized: false, error: "Invalid token.", status: 401 };
  }

  const result = await getSession(ctx, session_name);

  if (result.error) {
    return { authorized: false, error: result.error, status: result.status };
  }

  return { session: result.session, authorized: true };
}

export async function checkCredentials(
  req: Request,
  ctx: SupabaseContext,
): Promise<
  { session?: any; authorized: boolean; error?: string; status?: number }
> {
  const session_name = req.headers.get("x-session-name");
  const password = req.headers.get("x-session-password");

  if (!session_name || !password) {
    await logError(ctx, "auth", "checkSessionAuth", "Missing credentials", {
      message: "Header x-session-name or x-session-password is missing",
    });
    return { authorized: false, error: "Missing credentials.", status: 400 };
  }

  const result = await getSession(ctx, session_name);

  if (result.error) {
    return { authorized: false, error: result.error, status: result.status };
  }

  const session = result.session;

  const valid = await compare(password, session.password);
  if (!valid) {
    await logError(ctx, "auth", "checkSessionAuth", "Invalid password", {
      message: `Invalid password for session '${session_name}'`,
    });
    return {
      authorized: false,
      error: "Invalid session or password.",
      status: 401,
    };
  }

  return { session: session, authorized: true };
}

async function getSession(
  ctx: SupabaseContext,
  session_name: string,
): Promise<{ session?: any | null; error?: string; status?: number }> {
  const { data: session, error } = await ctx.supabaseAdmin
    .from("sessions")
    .select("*")
    .eq("name", session_name)
    .single();

  if (error) {
    await logError(
      ctx,
      "auth",
      "checkSessionAuth",
      "DB session query failed",
      error,
    );
    return {
      error: "Invalid session or password.",
      status: 401,
    };
  }

  if (!session) {
    await logError(ctx, "auth", "checkSessionAuth", "Session not found", {
      message: `Session name '${session_name}' not found`,
    });
    return {
      error: "Invalid session or password.",
      status: 401,
    };
  }

  const expiresAt = new Date(session.end_at).getTime();
  if (expiresAt < Date.now()) {
    await logError(ctx, "auth", "checkSessionAuth", "Session expired", {
      message: `Session '${session.name}' expired at ${session.end_at}`,
    });
    return {
      error: "Session has expired.",
      status: 410,
    };
  }

  return { session: session, status: 200 };
}

export async function createToken(session_name: string, duration: Date) {
  const secret = new TextEncoder().encode(Deno.env.get("jwt_secret"));
  const token = await new SignJWT({ session_name })
    .setProtectedHeader({ alg: jwtinfo.algorithm })
    .setIssuer(jwtinfo.issuer)
    .setIssuedAt()
    .setAudience(jwtinfo.audience)
    .setExpirationTime(duration)
    .sign(secret);
  return token;
}
