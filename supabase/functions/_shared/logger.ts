import { type SupabaseContext } from "jsr:@supabase/server";

/**
 * Builds a rich, human-readable error_message string.
 *
 * Example output:
 * [sessions][handleCreate] DB insert failed |
 *   code: 23505 |
 *   hint: — |
 *   detail: Key (name)=(foo) already exists. |
 *   msg: duplicate key value violates unique constraint "sessions_name_key"
 */
function buildMessage(fn: string, op: string, label: string, error: any): string {
  const parts: string[] = [
    `[${fn}][${op}] ${label}`,
  ];

  if (error?.code)    parts.push(`code: ${error.code}`);
  if (error?.hint)    parts.push(`hint: ${error.hint}`);
  if (error?.details) parts.push(`detail: ${error.details}`);
  if (error?.message) parts.push(`msg: ${error.message}`);

  // Fallback: if nothing above matched, stringify the whole error
  if (parts.length === 1) {
    try {
      parts.push(`raw: ${JSON.stringify(error)}`);
    } catch {
      parts.push(`raw: [unstringifiable error]`);
    }
  }

  return parts.join(" | ");
}

/**
 * Logs an error to the public.logs table AND to console.error.
 *
 * @param ctx   - SupabaseContext from the edge function (provides supabaseAdmin)
 * @param fn    - Edge function name, e.g. "sessions"
 * @param op    - Operation name, e.g. "handleCreate"
 * @param label - Short description, e.g. "DB insert failed"
 * @param error - The raw error object from Supabase / Deno
 */
export async function logError(
  ctx: SupabaseContext,
  fn: string,
  op: string,
  label: string,
  error: any,
): Promise<void> {
  const message = buildMessage(fn, op, label, error);

  // Always log to Supabase function logs
  console.error(message);

  // Write to DB — never throw if this fails (avoid error-in-error-handler)
  try {
    await ctx.supabaseAdmin
      .from("logs")
      .insert({ error_message: message });
  } catch (dbErr) {
    console.error("[logger] Failed to write to public.logs:", dbErr);
  }
}
