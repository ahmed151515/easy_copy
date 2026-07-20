import { compare } from "npm:bcrypt-ts";
import { type SupabaseContext } from "jsr:@supabase/server@^1";

export async function checkSessionAuth(
  req: Request,
  ctx: SupabaseContext,
): Promise<
  { session?: any; authorized: boolean; error?: string; status?: number }
> {
  const session_id = req.headers.get("x-session-id");
  const password = req.headers.get("x-session-password");

  if (!session_id || !password) {
    return { authorized: false, error: "Missing credentials.", status: 400 };
  }
  const { data: session, error } = await ctx.supabaseAdmin
    .from("sessions")
    .select("*")
    .eq("id", session_id)
    .single();

  if (error || !session) {
    return {
      authorized: false,
      error: "Invalid session or password.",
      status: 401,
    };
  }

  if (new Date(session.end_at) < new Date()) {
    return {
      authorized: false,
      error: "Session has expired.",
      status: 410,
    };
  }

  const valid = await compare(password, session.password);
  if (!valid) {
    return {
      authorized: false,
      error: "Invalid session or password.",
      status: 401,
    };
  }

  return { session: session, authorized: true };
}
