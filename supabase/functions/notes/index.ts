import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { type SupabaseContext, withSupabase } from "jsr:@supabase/server@^1";
import { checkSessionAuth } from "../_shared/auth.ts";
import { corsHeadersCustom } from "../_shared/cors.ts";
const LIMIT_NOTES = 5;
export default {
  fetch: withSupabase(
    { auth: "publishable", cors: corsHeadersCustom },
    async (req: Request, ctx: SupabaseContext) => {
      const auth = await checkSessionAuth(req, ctx);

      if (!auth.authorized) {
        return Response.json(
          { error: auth.error },
          { status: auth.status },
        );
      }

      const session = auth.session;

      switch (req.method) {
        case "POST":
          handleCreate(req, ctx, session);
          break;

        case "PATCH":
          handleUpdate(req, ctx, session);
          break;

        case "DELETE":
          handleDelete(req, ctx, session);
          break;

        default:
          return Response.json({ error: "Method Not Allowed" }, {
            status: 405,
          });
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

interface PostReqPayload {
  title: string;
  text: string;
}
async function handleCreate(req: Request, ctx: SupabaseContext, session: any) {
  const { title, text }: ReqPayload = await req.json();

  if (!isValidTitle(title)) {
    return Response.json(
      { error: "Title must be between 1 and 100 characters." },
      { status: 400 },
    );
  }

  if (!isValidText(text)) {
    return Response.json(
      { error: "Text cannot be empty." },
      { status: 400 },
    );
  }

  const { count, error: countError } = await ctx.supabaseAdmin
    .from("notes")
    .select("*", {
      count: "exact",
      head: true,
    })
    .eq("session_id", session.id);

  if (countError) {
    return Response.json(
      { error: countError.message },
      { status: 400 },
    );
  }

  if ((count ?? 0) >= LIMIT_NOTES) {
    return Response.json(
      { error: `You reached the limit of ${LIMIT_NOTES} Notes.` },
      { status: 400 },
    );
  }

  const { error } = await ctx.supabaseAdmin
    .from("notes")
    .insert({
      title: title.trim(),
      text: text.trim(),
      session_id: session.id,
    });

  if (error) {
    return Response.json(
      { error: error.message },
      { status: 400 },
    );
  }

  return Response.json(
    {
      message: "Note created successfully.",
    },
    {
      status: 201,
    },
  );
}

interface DeleteReqPayload {
  note_id: string;
}
async function handleDelete(req: Request, ctx: SupabaseContext, session: any) {
  const { note_id }: DeleteReqPayload = await req.json();
  const { error } = await ctx.supabaseAdmin.from("notes").delete().eq(
    "id",
    note_id,
  );

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return new Response(null, { status: 204 });
}
interface PatchReqPayload {
  title: string;
  text: string;
  note_id: string;
}
async function handleUpdate(req: Request, ctx: SupabaseContext, session: any) {
  const { title, text, note_id }: PatchReqPayload = await req.json();

  if (!isValidTitle(title)) {
    return Response.json(
      { error: "Title must be between 1 and 100 characters." },
      { status: 400 },
    );
  }

  if (!isValidText(text)) {
    return Response.json(
      { error: "Text cannot be empty." },
      { status: 400 },
    );
  }

  const { error } = await ctx.supabaseAdmin
    .from("notes")
    .update({ title: title, text: text })
    .eq("id", note_id);
}
