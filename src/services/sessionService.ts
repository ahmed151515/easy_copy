import { supabase } from "../db/supabase";
import { getHeaders } from "./get_headers";
import {
    getToken,
    setToken,
    clearToken,
    getSessionName,
    setSessionName,
    clearSessionData,
} from "../auth/token";

export type SessionDuration =
    | "15m"
    | "30m"
    | "60m";

export class SessionService {
    /**
     * Stores active session token and name.
     */
    setSession(session_name: string, token: string) {
        setSessionName(session_name);
        setToken(token);
    }

    /**
     * Clears all session credentials and token from sessionStorage.
     */
    clearSession() {
        clearSessionData();
    }

    /**
     * Legacy helper to remove credentials.
     */
    removeCredentials() {
        clearSessionData();
    }

    /**
     * Retrieves active session name and checks for active token.
     */
    getCredentials() {
        const session_name = getSessionName();
        const session_pass = "";
        return { session_name, session_pass };
    }

    /**
     * Checks if a valid session token exists locally.
     */
    hasToken(): boolean {
        return Boolean(getToken());
    }

    /**
     * Join an existing session using credentials in headers.
     * Note: Does NOT send x-token.
     */
    async join(name: string, password: string) {
        return await supabase.functions.invoke("sessions", {
            method: "GET",
            headers: {
                "x-session-name": name,
                "x-session-password": password,
            },
        });
    }

    /**
     * Restores/fetches current active session data using JWT token.
     * Note: Uses x-token header, does NOT send password.
     */
    async get() {
        return await supabase.functions.invoke("sessions", {
            method: "GET",
            headers: getHeaders(),
        });
    }

    /**
     * Creates a new session with name, password, and duration.
     * Note: Does NOT send x-token.
     */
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

    /**
     * Deletes active session using JWT token.
     * Note: Uses x-token header, does NOT send password.
     */
    async delete() {
        return await supabase.functions.invoke("sessions", {
            method: "DELETE",
            headers: getHeaders(),
        });
    }
}
