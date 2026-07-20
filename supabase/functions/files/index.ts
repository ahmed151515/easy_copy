import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { type SupabaseContext, withSupabase } from "jsr:@supabase/server";
import { checkSessionAuth } from "../_shared/auth.ts";
import { corsHeadersCustom } from "../_shared/cors.ts";

const LIMIT_FILES = 3;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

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
          return handleCreate(req, ctx, session);

        case "DELETE":
          return handleDelete(req, ctx, session);

        default:
          return Response.json({ error: "Method Not Allowed" }, {
            status: 405,
          });
      }
    },
  ),
};

async function handleCreate(
  req: Request,
  ctx: SupabaseContext,
  session: any,
): Promise<Response> {
  const form = await req.formData();

  const file = form.get("file");

  if (!(file instanceof File)) {
    return Response.json(
      { error: "File is required." },
      { status: 400 },
    );
  }

  if (file.size > MAX_FILE_SIZE) {
    return Response.json(
      { error: "File must be less than 5 MB." },
      { status: 400 },
    );
  }

  const { count, error: countError } = await ctx.supabaseAdmin
    .from("files")
    .select("*", {
      count: "exact",
      head: true,
    })
    .eq("session_id", session.id);

  if (countError) {
    return Response.json(
      { error: countError.message },
      { status: 500 },
    );
  }

  if ((count ?? 0) >= LIMIT_FILES) {
    return Response.json(
      { error: `You reached the limit of ${LIMIT_FILES} files.` },
      { status: 400 },
    );
  }

  const id = crypto.randomUUID();

  const extension = file.name.includes(".")
    ? file.name.substring(file.name.lastIndexOf("."))
    : "";

  const path = `${id}${extension}`;

  const { error: storageError } = await ctx.supabaseAdmin.storage
    .from("files")
    .upload(path, file);

  if (storageError) {
    return Response.json(
      { error: storageError.message },
      { status: 500 },
    );
  }

  const { error: dbError } = await ctx.supabaseAdmin
    .from("files")
    .insert({
      id,
      name: file.name,
      size: file.size,
      session_id: session.id,
      path,
    });

  if (dbError) {
    await ctx.supabaseAdmin.storage
      .from("files")
      .remove([path]);

    return Response.json(
      { error: dbError.message },
      { status: 500 },
    );
  }

  return Response.json(
    {
      id,
      name: file.name,
      size: file.size,
    },
    {
      status: 201,
    },
  );
}

interface DeleteReqPayload {
  file_id: string;
}
async function handleDelete(
  req: Request,
  ctx: SupabaseContext,
  session: any,
): Promise<Response> {
  let body: DeleteReqPayload;
  try {
    body = await req.json();
  } catch {
    return Response.json(
      { error: "Invalid JSON body" },
      { status: 400 },
    );
  }
  const { file_id } = body;

  const { data: filePath, error } = await ctx.supabaseAdmin.from("files")
    .select("path").eq("id", file_id).eq("session_id", session.id)
    .maybeSingle();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  if (!filePath) {
    return Response.json("not found", { status: 404 });
  }

  const { error: removeError } = await ctx.supabaseAdmin.storage
    .from("files")
    .remove([filePath.path]);

  if (removeError) {
    return Response.json({ error: removeError.message }, { status: 500 });
  }

  const { error: dbError } = await ctx.supabaseAdmin.from("files").delete()
    .eq("id", file_id)
    .eq("session_id", session.id);

  if (dbError) {
    return Response.json({ error: dbError.message }, { status: 500 });
  }

  return new Response(null, { status: 204 });
}
