import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { type SupabaseContext, withSupabase } from "jsr:@supabase/server@^1";
import { hash } from "npm:bcrypt-ts";
import { checkSessionAuth } from "../_shared/auth.ts";
import { corsHeadersCustom } from "../_shared/cors.ts";
import { deleteSession } from "../_shared/deleteSession.ts";
export default {
  fetch: withSupabase(
    { auth: "publishable", cors: corsHeadersCustom },
    async (req: Request, ctx: SupabaseContext) => {
      if (req.method === "POST") {
        return await handleCreate(req, ctx);
      }
      const auth = await checkSessionAuth(req, ctx);

      if (!auth.authorized) {
        return Response.json(
          { error: auth.error },
          { status: auth.status },
        );
      }

      const session = auth.session;

      switch (req.method) {
        case "GET":
          return await handleGet(req, ctx, session);
        case "DELETE":
          return await handleDelete(req, ctx, session);
        default:
          return Response.json({ error: "Method Not Allowed" }, {
            status: 405,
          });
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
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const { name, password, end_at } = body;
  if (!isValidName(name)) {
    return Response.json(
      {
        error: "Name must be between 1 and 50 characters.",
      },
      {
        status: 400,
      },
    );
  }

  const trim_name = name.trim();

  if (!isValidPassword(password)) {
    return Response.json(
      {
        error: "Password must be at least 5 characters.",
      },
      {
        status: 400,
      },
    );
  }
  const endDate = getEndDate(end_at);
  if (!endDate) {
    return Response.json(
      {
        error: "Invalid end_at.",
      },
      {
        status: 400,
      },
    );
  }
  const hashPassword = await hash(password);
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
    return Response.json(
      {
        error: error.message,
      },
      {
        status: error.code === "23505" ? 409 : 500,
      },
    );
  }
  return Response.json(data, {
    status: 201,
  });
}

async function handleGet(
  req: Request,
  ctx: SupabaseContext,
  session: any,
): Promise<Response> {
  const { data: notes, error: notesError } = await ctx.supabaseAdmin.from(
    "notes",
  ).select(
    "*",
  ).eq("session_id", session.id);

  if (notesError) {
    return Response.json(
      { error: notesError.message },
      { status: 500 },
    );
  }

  const { data: files, error: filesError } = await ctx.supabaseAdmin.from(
    "files",
  ).select(
    "*",
  ).eq("session_id", session.id);

  if (filesError) {
    return Response.json(
      { error: filesError.message },
      { status: 500 },
    );
  }

  return Response.json({ session: session, notes: notes, files: files }, {
    status: 200,
  });
}

async function handleDelete(
  req: Request,
  ctx: SupabaseContext,
  session: any,
): Promise<Response> {
  const error = await deleteSession(session.id, ctx);

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return new Response(null, { status: 204 });
}
