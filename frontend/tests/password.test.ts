import { describe, expect, test } from "bun:test";
import {
  checkNewPassword,
  errorText,
  passwordPolicy,
} from "@/app/profile/password";

describe("checkNewPassword", () => {
  test("accepts a password that meets the policy", () => {
    expect(checkNewPassword("Secret123")).toBeUndefined();
  });

  test("rejects a password shorter than minLength", () => {
    const short = "Ab1".padEnd(passwordPolicy.minLength - 1, "x");
    expect(checkNewPassword(short)).toContain(
      `at least ${passwordPolicy.minLength} characters`,
    );
  });

  test("requires an uppercase letter", () => {
    expect(checkNewPassword("secret123")).toBe(
      "New password needs an uppercase letter.",
    );
  });

  test("requires a lowercase letter", () => {
    expect(checkNewPassword("SECRET123")).toBe(
      "New password needs a lowercase letter.",
    );
  });

  test("requires a number", () => {
    expect(checkNewPassword("SecretPass")).toBe("New password needs a number.");
  });
});

describe("errorText", () => {
  test("returns a string error as is", () => {
    expect(errorText("Wrong password", "fallback")).toBe("Wrong password");
  });

  test("reads the message field of an error object", () => {
    expect(errorText({ message: "Email taken" }, "fallback")).toBe(
      "Email taken",
    );
  });

  test("joins the messages of an error array", () => {
    expect(errorText(["First.", { message: "Second." }], "fallback")).toBe(
      "First. Second.",
    );
  });

  test("returns the fallback when there is no message", () => {
    expect(errorText(undefined, "Something went wrong")).toBe(
      "Something went wrong",
    );
    expect(errorText({ code: 500 }, "Something went wrong")).toBe(
      "Something went wrong",
    );
  });
});
