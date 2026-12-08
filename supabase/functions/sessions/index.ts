import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { type SupabaseContext, withSupabase } from "jsr:@supabase/server";
import { hash } from "npm:bcrypt-ts";
import {
  checkCredentials,
  checkSessionAuth,
  createToken,
} from "../_shared/auth.ts";
import { corsHeadersCustom } from "../_shared/cors.ts";
import { deleteSession } from "../_shared/deleteSession.ts";
import { logError } from "../_shared/logger.ts";
import { jsonError, jsonSuccess } from "../_shared/response.ts";

export default {
  fetch: withSupabase(
    { auth: "publishable", cors: corsHeadersCustom },
    async (req: Request, ctx: SupabaseContext) => {
      if (req.method === "POST") {
        return await handleCreate(req, ctx);
      }
      // const auth = await checkSessionAuth(req, ctx);

      let auth;
      let useCredentials = false;
      if (!req.headers.has("x-token") && req.method === "GET") {
        auth = await checkCredentials(req, ctx);
        useCredentials = true;
      } else {
        auth = await checkSessionAuth(req, ctx);
      }

      if (!auth.authorized) {
        return jsonError(auth.error ?? "Unauthorized.", auth.status ?? 401);
      }

      const session = auth.session;

      switch (req.method) {
        case "GET":
          return await handleGet(req, ctx, session, useCredentials);
        case "DELETE":
          return await handleDelete(req, ctx, session);
        default:
          return jsonError("Method Not Allowed", 405);
      }
    },
  ),
};

function isValidName(name: string): boolean {
  if (typeof name !== "string") return false;
  const value = name.trim();
  return value.length >= 1 && value.length <= 50;
}

function isValidPassword(password: string): boolean {
  if (typeof password !== "string") return false;
  return password.length >= 5;
}

function getEndDate(expire: string): Date | null {
  const date = new Date();
  switch (expire) {
    case "15m":
      date.setMinutes(date.getMinutes() + 15);
      break;
    case "30m":
      date.setMinutes(date.getMinutes() + 30);
      break;
    case "60m":
      date.setMinutes(date.getMinutes() + 60);
      break;
    default:
      return null;
  }
  return date;
}

interface PostReqPayload {
  name: string;
  password: string;
  end_at: string;
}

async function handleCreate(
  req: Request,
  ctx: SupabaseContext,
): Promise<Response> {
  let body: PostReqPayload;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON body.", 400);
  }

  const { name, password, end_at } = body;
  if (!isValidName(name)) {
    return jsonError("Name must be between 1 and 50 characters.", 400);
  }

  const trim_name = name.trim();

  if (!isValidPassword(password)) {
    return jsonError("Password must be at least 5 characters.", 400);
  }

  const endDate = getEndDate(end_at);
  if (!endDate) {
    return jsonError("Invalid end_at duration. Use 15m, 30m, or 60m.", 400);
  }

  const hashPassword = await hash(password, 10);
  const { data, error } = await ctx.supabaseAdmin
    .from("sessions")
    .insert({
      name: trim_name,
      password: hashPassword,
      end_at: endDate,
    })
    .select("id, name, created_at, end_at")
    .single();

  if (error) {
    await logError(ctx, "sessions", "handleCreate", "DB insert failed", error);
    if (error.code === "23505") {
      return jsonError("Session name already exists.", 409);
    }
    return jsonError("Failed to create session.", 500);
  }

  const token = await createToken(trim_name, endDate);

  return jsonSuccess({ session: data, token }, 201);
}

async function handleGet(
  _req: Request,
  ctx: SupabaseContext,
  session: any,
  useCredentials: boolean,
): Promise<Response> {
  const { data: notes, error: notesError } = await ctx.supabaseAdmin
    .from("notes")
    .select("id, title, created_at")
    .eq("session_id", session.id);

  if (notesError) {
    await logError(
      ctx,
      "sessions",
      "handleGet",
      "DB notes query failed",
      notesError,
    );
    return jsonError("Failed to fetch session notes.", 500);
  }

  const { data: files, error: filesError } = await ctx.supabaseAdmin
    .from("files")
    .select("id, name, size, created_at")
    .eq("session_id", session.id);

  if (filesError) {
    await logError(
      ctx,
      "sessions",
      "handleGet",
      "DB files query failed",
      filesError,
    );
    return jsonError("Failed to fetch session files.", 500);
  }

  // Omit hashed password from returned session payload
  const { password: _password, ...safeSession } = session;

  if (useCredentials) {
    const token = await createToken(
      safeSession.name,
      new Date(safeSession.end_at),
    );
    return jsonSuccess({ session: safeSession, token, notes, files }, 200);
  }

  return jsonSuccess({ session: safeSession, notes, files }, 200);
}

async function handleDelete(
  _req: Request,
  ctx: SupabaseContext,
  session: any,
): Promise<Response> {
  const error = await deleteSession(session.id, ctx);

  if (error) {
    await logError(
      ctx,
      "sessions",
      "handleDelete",
      "Delete session failed",
      error,
    );
    return jsonError("Failed to delete session.", 500);
  }

  return new Response(null, { status: 204 });
}
