import { describe, it, expect, beforeEach } from "vitest";
import router from "../router/index";

describe("Vue Router Navigation Guards", () => {
  beforeEach(async () => {
    sessionStorage.clear();
    await router.push("/");
  });

  it("redirects unauthenticated user from /sessions/data to /sessions", async () => {
    await router.push("/sessions/data");
    expect(router.currentRoute.value.path).toBe("/sessions");
  });

  it("allows access to /sessions/data when valid credentials exist in sessionStorage", async () => {
    sessionStorage.setItem("session_name", "test-room");
    sessionStorage.setItem("session_pass", "password123");

    await router.push("/sessions/data");
    expect(router.currentRoute.value.path).toBe("/sessions/data");
  });

  it("allows direct navigation to public routes without credentials", async () => {
    await router.push("/");
    expect(router.currentRoute.value.path).toBe("/");

    await router.push("/sessions");
    expect(router.currentRoute.value.path).toBe("/sessions");

    await router.push("/sessions/create");
    expect(router.currentRoute.value.path).toBe("/sessions/create");

    await router.push("/sessions/join");
    expect(router.currentRoute.value.path).toBe("/sessions/join");
  });
});
