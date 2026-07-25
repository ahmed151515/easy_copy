import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { type SupabaseContext, withSupabase } from "jsr:@supabase/server";
import { checkSessionAuth } from "../_shared/auth.ts";
import { corsHeadersCustom } from "../_shared/cors.ts";
import { logError } from "../_shared/logger.ts";
import { jsonError, jsonSuccess } from "../_shared/response.ts";

const LIMIT_FILES = 3;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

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
        case "DELETE":
          return await handleDelete(req, ctx, session);
        default:
          return jsonError("Method Not Allowed", 405);
      }
    },
  ),
};

async function handleGet(req: Request, ctx: SupabaseContext, session: any) {
  const url = new URL(req.url);
  const id = url.searchParams.get("id");

  if (!id) {
    return jsonError("File ID is required.", 400);
  }

  const { data, error } = await ctx.supabaseAdmin
    .from("files")
    .select("path")
    .eq("id", id)
    .eq("session_id", session.id)
    .maybeSingle();

  if (error) {
    await logError(
      ctx,
      "files",
      "handleGet",
      "DB fetch file record failed",
      error,
    );
    return jsonError("Failed to fetch file.", 500);
  }

  if (!data) {
    return jsonError("File not found.", 404);
  }

  const { data: signedData, error: signedError } = await ctx.supabaseAdmin
    .storage
    .from("files")
    .createSignedUrl(data.path, 60);

  if (signedError || !signedData?.signedUrl) {
    await logError(
      ctx,
      "files",
      "handleGet",
      "Storage signed URL failed",
      signedError ?? new Error("signedUrl missing"),
    );
    return jsonError("Failed to generate file URL.", 500);
  }

  return jsonSuccess({ fileUrl: signedData.signedUrl }, 200);
}

async function handleCreate(
  req: Request,
  ctx: SupabaseContext,
  session: any,
): Promise<Response> {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return jsonError("Invalid form data payload.", 400);
  }

  const file = form.get("file");

  if (!(file instanceof File)) {
    return jsonError("File is required.", 400);
  }

  if (file.size > MAX_FILE_SIZE) {
    return jsonError("File must be less than 5 MB.", 400);
  }

  const { count, error: countError } = await ctx.supabaseAdmin
    .from("files")
    .select("*", {
      count: "exact",
      head: true,
    })
    .eq("session_id", session.id);

  if (countError) {
    await logError(
      ctx,
      "files",
      "handleCreate",
      "DB count files failed",
      countError,
    );
    return jsonError("Failed to check file limit.", 500);
  }

  if ((count ?? 0) >= LIMIT_FILES) {
    return jsonError(`You reached the limit of ${LIMIT_FILES} files.`, 400);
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
    await logError(
      ctx,
      "files",
      "handleCreate",
      "Storage upload failed",
      storageError,
    );
    return jsonError("Failed to upload file to storage.", 500);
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
    await logError(
      ctx,
      "files",
      "handleCreate",
      "DB insert file metadata failed",
      dbError,
    );
    await ctx.supabaseAdmin.storage
      .from("files")
      .remove([path]);

    return jsonError("Failed to save file metadata.", 500);
  }

  return jsonSuccess(
    {
      id,
      name: file.name,
      size: file.size,
    },
    201,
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
    return jsonError("Invalid JSON body.", 400);
  }

  const { file_id } = body;
  if (!file_id) {
    return jsonError("file_id is required.", 400);
  }

  const { data: filePath, error } = await ctx.supabaseAdmin
    .from("files")
    .select("path")
    .eq("id", file_id)
    .eq("session_id", session.id)
    .maybeSingle();

  if (error) {
    await logError(
      ctx,
      "files",
      "handleDelete",
      "DB query file path failed",
      error,
    );
    return jsonError("Failed to query file.", 500);
  }

  if (!filePath) {
    return jsonError("File not found.", 404);
  }

  const { error: removeError } = await ctx.supabaseAdmin.storage
    .from("files")
    .remove([filePath.path]);

  if (removeError) {
    await logError(
      ctx,
      "files",
      "handleDelete",
      "Storage remove file failed",
      removeError,
    );
    return jsonError("Failed to delete file from storage.", 500);
  }

  const { error: dbError } = await ctx.supabaseAdmin
    .from("files")
    .delete()
    .eq("id", file_id)
    .eq("session_id", session.id);

  if (dbError) {
    await logError(
      ctx,
      "files",
      "handleDelete",
      "DB delete file metadata failed",
      dbError,
    );
    return jsonError("Failed to delete file metadata.", 500);
  }

  return new Response(null, { status: 204 });
}
