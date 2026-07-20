import { type SupabaseContext } from "jsr:@supabase/server@^1";


export async function deleteSession(
    session_id: string,
    ctx: SupabaseContext,
): Promise<Error | null> {
    const error = await _deleteSession(session_id, ctx);

    if (error) {
        await ctx.supabaseAdmin.from("deletion_failures").insert({
            session_id: session_id,
            error_message: error.message,
        });
        return error;
    }

    return null;
}

async function _deleteSession(
    session_id: string,
    ctx: SupabaseContext,
): Promise<Error | null> {
    const { data: filesData, error: filesError } = await ctx.supabaseAdmin
        .from("files")
        .select("path")
        .eq("session_id", session_id);

    if (filesError) {
        return filesError;
    }

    if (filesData && filesData.length > 0) {
        const { error: removeError } = await ctx.supabaseAdmin.storage
            .from("files")
            .remove(filesData.map((f) => f.path));

        if (removeError) {
            return removeError;
        }
    }

    const { error: deleteError } = await ctx.supabaseAdmin
        .from("sessions")
        .delete()
        .eq("id", session_id);

    if (deleteError) {
        return deleteError;
    }

    return null;
}
