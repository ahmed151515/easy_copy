import { getToken } from "../auth/token";

export function getHeaders(): Record<string, string> {
    const token = getToken();
    const headers: Record<string, string> = {};

    if (token) {
        headers["x-token"] = token;
    }

    return headers;
}
