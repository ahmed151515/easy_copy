import { describe, it, expect } from "vitest";
import { parseEdgeError } from "../services/errorDialog";

describe("parseEdgeError Utility", () => {
  it("returns generic message for null or undefined error", async () => {
    expect(await parseEdgeError(null)).toBe("An unexpected error occurred.");
    expect(await parseEdgeError(undefined)).toBe("An unexpected error occurred.");
  });

  it("extracts structured error field from edge context json", async () => {
    const errorObj = {
      context: {
        status: 400,
        json: async () => ({ error: "Invalid session or password." }),
      },
    };
    const message = await parseEdgeError(errorObj);
    expect(message).toBe("Invalid session or password.");
  });

  it("extracts structured auth message field from edge context json", async () => {
    const errorObj = {
      context: {
        status: 401,
        json: async () => ({ message: "Invalid JWT token", code: "auth_err" }),
      },
    };
    const message = await parseEdgeError(errorObj);
    expect(message).toBe("Auth error: Invalid JWT token (auth_err)");
  });

  it("handles string error messages", async () => {
    const message = await parseEdgeError("Custom string error");
    expect(message).toBe("Custom string error");
  });

  it("transforms generic Edge Function non-2xx status error message", async () => {
    const errorObj = { message: "Edge Function returned a non-2xx status code" };
    const message = await parseEdgeError(errorObj);
    expect(message).toBe(
      "Session invalid or expired. Please join or create a session again.",
    );
  });

  it("returns standard error.message for standard Error objects", async () => {
    const errorObj = new Error("Database connection failed");
    const message = await parseEdgeError(errorObj);
    expect(message).toBe("Database connection failed");
  });
});
