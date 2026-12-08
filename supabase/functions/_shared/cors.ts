import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const corsHeadersCustom = { ...corsHeaders, "Cache-Control": "no-store" };

corsHeadersCustom["Access-Control-Allow-Headers"] = [
    corsHeadersCustom["Access-Control-Allow-Headers"],
    "x-session-name",
    "x-session-password",
    "x-token",
].join(", ");

export { corsHeadersCustom };
