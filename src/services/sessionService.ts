import { supabase } from "../db/supabase";
import { getHeaders } from "./get_headers";

export type SessionDuration =
    | "15m"
    | "30m"
    | "60m";

export class SessionService {
    /**
     * Stores active session credentials in sessionStorage under standard keys 'session_name' and 'session_pass'.
     * Automatically overwrites any previous session credentials.
     */
    setCredentials(session_name: string, session_pass: string) {
        sessionStorage.setItem("session_name", session_name);
        sessionStorage.setItem("session_pass", session_pass);
    }

    /**
     * Clears all session credentials from sessionStorage upon logout, session deletion, or expiration.
     */
    removeCredentials() {
        sessionStorage.removeItem("session_name");
        sessionStorage.removeItem("session_pass");
    }

    /**
     * Retrieves active session credentials from sessionStorage.
     */
    getCredentials() {
        const session_name = sessionStorage.getItem("session_name") ?? "";
        const session_pass = sessionStorage.getItem("session_pass") ?? "";
        return { session_name, session_pass };
    }

    async get() {
        return await supabase.functions.invoke(`sessions`, {
            method: "GET",
            headers: getHeaders(),
        });
    }

    async post(name: string, password: string, endAt: SessionDuration) {
        return await supabase.functions.invoke("sessions", {
            method: "POST",
            body: {
                name: name,
                password: password,
                end_at: endAt,
            },
        });
    }

    async delete() {
        return await supabase.functions.invoke("sessions", {
            method: "DELETE",
            headers: getHeaders(),
        });
    }
}
