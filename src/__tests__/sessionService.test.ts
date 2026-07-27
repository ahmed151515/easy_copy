import { describe, it, expect, beforeEach } from "vitest";
import { SessionService } from "../services/sessionService";

describe("SessionService Credentials Management", () => {
  let service: SessionService;

  beforeEach(() => {
    sessionStorage.clear();
    service = new SessionService();
  });

  it("should store credentials in sessionStorage", () => {
    service.setCredentials("test-session", "secret123");
    expect(sessionStorage.getItem("session_name")).toBe("test-session");
    expect(sessionStorage.getItem("session_pass")).toBe("secret123");
  });

  it("should retrieve stored credentials", () => {
    sessionStorage.setItem("session_name", "my-room");
    sessionStorage.setItem("session_pass", "pass456");

    const creds = service.getCredentials();
    expect(creds.session_name).toBe("my-room");
    expect(creds.session_pass).toBe("pass456");
  });

  it("should return empty strings when no credentials exist", () => {
    const creds = service.getCredentials();
    expect(creds.session_name).toBe("");
    expect(creds.session_pass).toBe("");
  });

  it("should remove credentials on removeCredentials call", () => {
    service.setCredentials("temp-session", "pass789");
    service.removeCredentials();

    expect(sessionStorage.getItem("session_name")).toBeNull();
    expect(sessionStorage.getItem("session_pass")).toBeNull();
  });
});
