import { compare } from "npm:bcrypt-ts";
import { type SupabaseContext } from "jsr:@supabase/server";
import { logError } from "./logger.ts";

export async function checkSessionAuth(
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
      authorized: false,
      error: "Invalid session or password.",
      status: 401,
    };
  }

  if (!session) {
    await logError(ctx, "auth", "checkSessionAuth", "Session not found", {
      message: `Session name '${session_name}' not found`,
    });
    return {
      authorized: false,
      error: "Invalid session or password.",
      status: 401,
    };
  }

  const expiresAt = new Date(session.end_at).getTime();
  if (expiresAt < Date.now()) {
    await logError(ctx, "auth", "checkSessionAuth", "Session expired", {
      message: `Session '${session_name}' expired at ${session.end_at}`,
    });
    return {
      authorized: false,
      error: "Session has expired.",
      status: 410,
    };
  }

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
