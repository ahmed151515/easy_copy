import { corsHeaders } from "jsr:@supabase/supabase-js@2/cors";

 const corsHeadersCustom = {...corsHeaders}

corsHeadersCustom["Access-Control-Allow-Headers"] = [
    corsHeadersCustom["Access-Control-Allow-Headers"],
    "x-session-id",
    "x-session-password",
].join(", ");


export { corsHeadersCustom };
