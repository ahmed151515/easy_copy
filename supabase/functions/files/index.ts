import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { type SupabaseContext, withSupabase } from "jsr:@supabase/server";
import { checkSessionAuth } from "../_shared/auth.ts";
import { corsHeadersCustom } from "../_shared/cors.ts";
import { logError } from "../_shared/logger.ts";
import { jsonError, jsonSuccess } from "../_shared/response.ts";
import { storageClient } from "../_shared/storage.ts";

const LIMIT_FILES_SIZE = 100 * 1024 * 1024;
const MAX_FILE_SIZE = 50 * 1024 * 1024;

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
    .select("path,name")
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

  const { url: fileUrl, error: storageError } = await storageClient
    .getDownloadPresignedUrl(
      data.path,
      new Date(session.end_at),
      data.name,
    );

  if (storageError) {
    await logError(
      ctx,
      "files",
      "handleGet",
      "Storage signed URL failed",
      storageError,
    );
    return jsonError("Failed to generate file URL.", 500);
  }

  return jsonSuccess({ fileUrl: fileUrl }, 200);
}
interface PostReqPayload {
  name: string;
  size: number;
}
async function handleCreate(
  req: Request,
  ctx: SupabaseContext,
  session: any,
): Promise<Response> {
  let body: PostReqPayload;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON body.", 400);
  }
  const { name, size } = body;

  if (!name || typeof size !== "number" || size <= 0) {
    return jsonError("Name and size are required.", 400);
  }

  if (size > MAX_FILE_SIZE) {
    return jsonError(
      `File must be less than ${(MAX_FILE_SIZE / (1024 * 1024))} MB.`,
      400,
    );
  }

  const { data: sizeSum, error: sizeSumError } = await ctx.supabaseAdmin
    .from("files")
    .select("size.sum()")
    .eq("session_id", session.id)
    .single();

  if (sizeSumError) {
    await logError(
      ctx,
      "files",
      "handleCreate",
      "DB sum  files failed",
      sizeSumError,
    );
    return jsonError("Failed to check file limit.", 500);
  }
  const currentTotal = sizeSum?.sum ?? 0;

  if (currentTotal + size > LIMIT_FILES_SIZE) {
    return jsonError(
      `You reached the limit of ${(LIMIT_FILES_SIZE / (1024 * 1024))} MB.`,
      400,
    );
  }

  const id = crypto.randomUUID();

  const extension = name.includes(".")
    ? name.substring(name.lastIndexOf("."))
    : "";

  const path = `${id}${extension}`;

  const { error: storageError, url, token } = await storageClient
    .getUploadPresignedUrl(
      path,
    );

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
      name,
      size,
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
    await storageClient.removeFiles([path]);
    return jsonError("Failed to save file metadata.", 500);
  }

  return jsonSuccess(
    {
      id,
      name,
      size,
      url,
      token,
      path,
    },
    200,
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

  const { error: removeError } = await storageClient.removeFiles([
    filePath.path,
  ]);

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
