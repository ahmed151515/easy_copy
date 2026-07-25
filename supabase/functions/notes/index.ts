import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { type SupabaseContext, withSupabase } from "jsr:@supabase/server";
import { checkSessionAuth } from "../_shared/auth.ts";
import { corsHeadersCustom } from "../_shared/cors.ts";
import { logError } from "../_shared/logger.ts";
import { jsonError, jsonSuccess } from "../_shared/response.ts";

const LIMIT_NOTES = 5;

export default {
  fetch: withSupabase(
    { auth: "publishable", cors: corsHeadersCustom },
    async (req: Request, ctx: SupabaseContext) => {
      const auth = await checkSessionAuth(req, ctx);

      if (!auth.authorized) {
        return jsonError(auth.error ?? "Unauthorized.", auth.status ?? 401);
      }

      const session = auth.session;

      switch (req.method) {
        case "GET":
          return await handleGet(req, ctx, session);
        case "POST":
          return await handleCreate(req, ctx, session);
        case "PATCH":
          return await handleUpdate(req, ctx, session);
        case "DELETE":
          return await handleDelete(req, ctx, session);
        default:
          return jsonError("Method Not Allowed", 405);
      }
    },
  ),
};

function isValidTitle(title: string): boolean {
  if (typeof title !== "string") return false;
  const value = title.trim();
  return value.length >= 1 && value.length <= 100;
}

function isValidText(text: string): boolean {
  if (typeof text !== "string") return false;
  return text.trim().length > 0;
}

async function handleGet(req: Request, ctx: SupabaseContext, session: any) {
  const url = new URL(req.url);
  const id = url.searchParams.get("id");

  if (!id) {
    return jsonError("Note ID is required.", 400);
  }

  const { data, error } = await ctx.supabaseAdmin
    .from("notes")
    .select("*")
    .eq("id", id)
    .eq("session_id", session.id)
    .maybeSingle();

  if (error) {
    await logError(ctx, "notes", "handleGet", "DB fetch note failed", error);
    return jsonError("Failed to fetch note.", 500);
  }

  if (!data) {
    return jsonError("Note not found.", 404);
  }

  return jsonSuccess({ data }, 200);
}

interface PostReqPayload {
  title: string;
  text: string;
}

async function handleCreate(req: Request, ctx: SupabaseContext, session: any) {
  let body: PostReqPayload;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON body.", 400);
  }

  const { title, text } = body;

  if (!isValidTitle(title)) {
    return jsonError("Title must be between 1 and 100 characters.", 400);
  }

  if (!isValidText(text)) {
    return jsonError("Text cannot be empty.", 400);
  }

  const { count, error: countError } = await ctx.supabaseAdmin
    .from("notes")
    .select("*", {
      count: "exact",
      head: true,
    })
    .eq("session_id", session.id);

  if (countError) {
    await logError(ctx, "notes", "handleCreate", "DB count notes failed", countError);
    return jsonError("Failed to check note limit.", 500);
  }

  if ((count ?? 0) >= LIMIT_NOTES) {
    return jsonError(`You reached the limit of ${LIMIT_NOTES} Notes.`, 400);
  }

  const { data, error } = await ctx.supabaseAdmin
    .from("notes")
    .insert({
      title: title.trim(),
      text: text.trim(),
      session_id: session.id,
    })
    .select("id, title, text, created_at")
    .single();

  if (error) {
    await logError(ctx, "notes", "handleCreate", "DB insert note failed", error);
    return jsonError("Failed to create note.", 500);
  }

  return jsonSuccess(
    {
      message: "Note created successfully.",
      data,
    },
    201,
  );
}

interface PatchReqPayload {
  title: string;
  text: string;
  note_id: string;
}

async function handleUpdate(req: Request, ctx: SupabaseContext, session: any) {
  let body: PatchReqPayload;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON body.", 400);
  }

  const { title, text, note_id } = body;

  if (!note_id) {
    return jsonError("note_id is required.", 400);
  }

  if (!isValidTitle(title)) {
    return jsonError("Title must be between 1 and 100 characters.", 400);
  }

  if (!isValidText(text)) {
    return jsonError("Text cannot be empty.", 400);
  }

  const { error } = await ctx.supabaseAdmin
    .from("notes")
    .update({ title: title.trim(), text: text.trim() })
    .eq("id", note_id)
    .eq("session_id", session.id);

  if (error) {
    await logError(ctx, "notes", "handleUpdate", "DB update note failed", error);
    return jsonError("Failed to update note.", 500);
  }

  return jsonSuccess({ message: "Note updated successfully." }, 200);
}

interface DeleteReqPayload {
  note_id: string;
}

async function handleDelete(req: Request, ctx: SupabaseContext, session: any) {
  let body: DeleteReqPayload;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON body.", 400);
  }

  const { note_id } = body;

  if (!note_id) {
    return jsonError("note_id is required.", 400);
  }

  const { error } = await ctx.supabaseAdmin
    .from("notes")
    .delete()
    .eq("id", note_id)
    .eq("session_id", session.id);

  if (error) {
    await logError(ctx, "notes", "handleDelete", "DB delete note failed", error);
    return jsonError("Failed to delete note.", 500);
  }

  return new Response(null, { status: 204 });
}

