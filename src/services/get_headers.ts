export function getHeaders() {
    const session_name = sessionStorage.getItem("session_name") ?? "";
    const session_pass = sessionStorage.getItem("session_pass") ?? "";

    return {
        "x-session-name": session_name,
        "x-session-password": session_pass,
    };
}
