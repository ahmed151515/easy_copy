import { describe, it, expect, beforeEach, vi } from "vitest";

const { invokeMock } = vi.hoisted(() => ({
  invokeMock: vi.fn(),
}));

vi.mock("../db/supabase", () => ({
  supabase: {
    functions: {
      invoke: (...args: unknown[]) => invokeMock(...args),
    },
  },
}));

import { SessionService } from "../services/sessionService";

describe("SessionService Token & Authentication Management", () => {
  let service: SessionService;

  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
    service = new SessionService();
  });

  it("should store token and session name without storing password", () => {
    service.setSession("test-session", "jwt-token-123");
    expect(sessionStorage.getItem("session_name")).toBe("test-session");
    expect(sessionStorage.getItem("easy_copy_token")).toBe("jwt-token-123");
    expect(sessionStorage.getItem("session_pass")).toBeNull();
    expect(service.hasToken()).toBe(true);
  });

  it("should retrieve stored session credentials without password", () => {
    service.setSession("my-room", "jwt-token-456");

    const creds = service.getCredentials();
    expect(creds.session_name).toBe("my-room");
    expect(creds.session_pass).toBe("");
  });

  it("should clear session and token on clearSession / removeCredentials", () => {
    service.setSession("temp-session", "jwt-token-789");
    service.clearSession();

    expect(sessionStorage.getItem("easy_copy_token")).toBeNull();
    expect(sessionStorage.getItem("session_name")).toBeNull();
    expect(service.hasToken()).toBe(false);
  });

  it("should send credentials in headers when joining a session (no x-token)", async () => {
    invokeMock.mockResolvedValueOnce({
      data: {
        session: { id: "1", name: "room", created_at: "", end_at: "" },
        token: "jwt-join-token",
        notes: [],
        files: [],
      },
      error: null,
    });

    const result = await service.join("room", "secret123");

    expect(invokeMock).toHaveBeenCalledWith("sessions", {
      method: "GET",
      headers: {
        "x-session-name": "room",
        "x-session-password": "secret123",
      },
    });
    expect(result.data?.token).toBe("jwt-join-token");
  });

  it("should send x-token when getting session data (no credentials)", async () => {
    service.setSession("room", "jwt-auth-token");
    invokeMock.mockResolvedValueOnce({
      data: {
        session: { id: "1", name: "room", created_at: "", end_at: "" },
        notes: [],
        files: [],
      },
      error: null,
    });

    await service.get();

    expect(invokeMock).toHaveBeenCalledWith("sessions", {
      method: "GET",
      headers: {
        "x-token": "jwt-auth-token",
      },
    });
  });

  it("should not send x-token when creating a new session", async () => {
    invokeMock.mockResolvedValueOnce({
      data: {
        session: { id: "1", name: "new-room", created_at: "", end_at: "" },
        token: "jwt-create-token",
      },
      error: null,
    });

    await service.post("new-room", "secret123", "30m");

    expect(invokeMock).toHaveBeenCalledWith("sessions", {
      method: "POST",
      body: {
        name: "new-room",
        password: "secret123",
        end_at: "30m",
      },
    });
  });

  it("should send x-token when deleting an active session", async () => {
    service.setSession("room", "jwt-del-token");
    invokeMock.mockResolvedValueOnce({ data: null, error: null });

    await service.delete();

    expect(invokeMock).toHaveBeenCalledWith("sessions", {
      method: "DELETE",
      headers: {
        "x-token": "jwt-del-token",
      },
    });
  });
});
