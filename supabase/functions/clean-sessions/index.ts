import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { type SupabaseContext, withSupabase } from "jsr:@supabase/server";
import { deleteSession } from "../_shared/deleteSession.ts";
import { logError } from "../_shared/logger.ts";
import { jsonError, jsonSuccess } from "../_shared/response.ts";

export default {
  fetch: withSupabase(
    { auth: ["secret"] },
    async (_req: Request, ctx: SupabaseContext) => {
      const BATCH_LIMIT = 50;
      const CONCURRENCY = 10;

      const { data: expired, error } = await ctx.supabaseAdmin
        .from("sessions")
        .select("id")
        .lte("end_at", new Date().toISOString())
        .limit(BATCH_LIMIT);

      if (error) {
        await logError(ctx, "clean-sessions", "fetch", "DB query expired sessions failed", error);
        return jsonError("Failed to query expired sessions.", 500);
      }

      const queue = expired ?? [];
      let cleanedCount = 0;

      while (queue.length > 0) {
        let limit = CONCURRENCY;
        const tasks = [];
        while (queue.length > 0 && limit > 0) {
          const item = queue.shift();
          if (item?.id) {
            tasks.push(deleteSession(item.id, ctx));
            cleanedCount++;
          }
          --limit;
        }

        await Promise.all(tasks);
      }

      return jsonSuccess({ message: "Expired sessions cleanup complete.", cleaned: cleanedCount }, 200);
    },
  ),
};

