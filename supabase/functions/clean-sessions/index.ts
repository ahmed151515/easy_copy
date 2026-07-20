import "@supabase/functions-js/edge-runtime.d.ts";
import { type SupabaseContext, withSupabase } from "@supabase/server";
import { deleteSession } from "../_shared/deleteSession.ts";

export default {
  fetch: withSupabase(
    { auth: ["secret"] },
    async (req: Request, ctx: SupabaseContext) => {
      const BATCH_LIMIT = 50;
      const CONCURRENCY = 10;

      const { data: expired, error } = await ctx.supabaseAdmin
        .from("sessions")
        .select("id")
        .lte("end_at", new Date().toISOString())
        .limit(BATCH_LIMIT);

      if (error) {
        return Response.json({ error: error.message }, { status: 500 });
      }

      const queue = expired ?? [];
      let i = 0;
      const tasks = [];
      while (queue.length > 0) {
        let limit = CONCURRENCY;
        while (queue.length > 0 && limit > 0) {
          tasks.push(deleteSession(queue.shift(), ctx));
          --limit;
        }

        await Promise.all(tasks);
        tasks.length = 0;

        return new Response(null, { status: 200 });
      }
    },
  ),
};
