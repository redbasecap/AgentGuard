import { describe, expect, it } from "vitest";
import { redactPii, redactSecrets, redactString } from "./redaction";

describe("PII redaction", () => {
  it("redacts email addresses", () => {
    expect(redactString("Contact alice@example.com")).toBe("Contact a***@example.com");
  });

  it("redacts phone numbers", () => {
    expect(redactString("Call +1 (415) 555-2671 before deploying")).toBe(
      "Call [redacted-phone] before deploying"
    );
  });

  it("redacts common token formats", () => {
    expect(
      redactSecrets("github=ghp_live_token openai=sk_live_token slack=xoxb-123-456-token aws=AKIAIOSFODNN7EXAMPLE")
    ).toBe("github=[redacted-secret] openai=[redacted-secret] slack=[redacted-secret] aws=[redacted-secret]");
    expect(redactSecrets("api_key: live-value")).toBe("api_key: [redacted-secret]");
  });

  it("redacts IBAN values", () => {
    expect(redactString("Refund to CH9300762011623852957")).toBe("Refund to [redacted-iban]");
  });

  it("redacts customer identifiers", () => {
    expect(redactString("Review customer_98765 and cus12345")).toBe(
      "Review [redacted-customer-id] and [redacted-customer-id]"
    );
  });

  it("redacts nested object values", () => {
    expect(
      redactPii({
        profile: {
          email: "ada@example.com",
          phone: "+1 212 555 0198",
          token: "ghp_live_token"
        },
        billing: {
          iban: "DE89370400440532013000"
        },
        customerId: "cus_123456"
      })
    ).toEqual({
      profile: {
        email: "a***@example.com",
        phone: "[redacted-phone]",
        token: "[redacted-secret]"
      },
      billing: {
        iban: "[redacted-iban]"
      },
      customerId: "[redacted-customer-id]"
    });
  });

  it("preserves null values", () => {
    expect(redactPii({ email: null, nested: { token: null } })).toEqual({ email: null, nested: { token: null } });
    expect(redactPii(null)).toBeNull();
  });

  it("leaves already-redacted content stable", () => {
    expect(
      redactPii({
        email: "[redacted-email]",
        phone: "[redacted-phone]",
        token: "[redacted-secret]",
        iban: "[redacted-iban]",
        customerId: "[redacted-customer-id]"
      })
    ).toEqual({
      email: "[redacted-email]",
      phone: "[redacted-phone]",
      token: "[redacted-secret]",
      iban: "[redacted-iban]",
      customerId: "[redacted-customer-id]"
    });
  });
});
