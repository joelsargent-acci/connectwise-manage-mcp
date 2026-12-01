import { describe, it, expect } from "vitest";
import { isValidHostHeader, parseRequestTarget } from "../request-target.js";

// ACCi fork: replaces upstream host-header.test.ts, which imports a
// startHttpTransport export introduced by a later upstream commit (f501176)
// that this fork deliberately does not take.

describe("isValidHostHeader", () => {
  it("rejects the malformed Host values that crashed the server", () => {
    for (const bad of ["[", "[::1", "a b", "evil/path", "user@host", "host?x", "host#x", "a\\b"]) {
      expect(isValidHostHeader(bad), bad).toBe(false);
    }
  });
  it("accepts normal Host values, and missing Host (HTTP/1.0)", () => {
    for (const ok of [
      "connectwise-manage-mcp.ambitiousfield-2631f71f.southcentralus.azurecontainerapps.io",
      "localhost:8080",
      "[::1]:8080",
      undefined,
      "",
    ]) {
      expect(isValidHostHeader(ok), String(ok)).toBe(true);
    }
  });
});

describe("parseRequestTarget", () => {
  it("parses origin-form paths against a fixed base, never the Host header", () => {
    const url = parseRequestTarget("/mcp?x=1");
    expect(url?.pathname).toBe("/mcp");
    expect(url?.host).toBe("localhost");
  });
  it("rejects targets that would move the host off the fixed base", () => {
    for (const bad of ["//evil.com/x", "/\\evil.com/x", "/\t/evil.com", "http://evil.com/", "mcp"]) {
      expect(parseRequestTarget(bad), JSON.stringify(bad)).toBeNull();
    }
  });
  it("treats a missing target as the root path", () => {
    expect(parseRequestTarget(undefined)?.pathname).toBe("/");
  });
});