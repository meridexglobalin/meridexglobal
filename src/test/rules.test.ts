import { describe, expect, it } from "vitest";
import { enquirySchema, isAdminHref, isValidEmail } from "@/lib/validation";

describe("business rules", () => {
  it("never treats the incomplete supplied email as a valid public email", () => {
    expect(isValidEmail("info.meridexglobal")).toBe(false);
    expect(isValidEmail("info@meridexglobal.in")).toBe(true);
  });

  it("blocks admin links from public navigation", () => {
    expect(isAdminHref("/admin")).toBe(true);
    expect(isAdminHref("/admin/products")).toBe(true);
    expect(isAdminHref("/about")).toBe(false);
  });

  it("requires consent before an enquiry is accepted", () => {
    const base = { full_name: "Jane Buyer", email: "jane@example.com", country: "Germany" };
    expect(enquirySchema.safeParse({ ...base, consent: false }).success).toBe(false);
    expect(enquirySchema.safeParse({ ...base, consent: true }).success).toBe(true);
  });

  it("requires name, email and country on an enquiry", () => {
    expect(
      enquirySchema.safeParse({ consent: true, email: "jane@example.com", country: "Germany" })
        .success,
    ).toBe(false);
    expect(
      enquirySchema.safeParse({ consent: true, full_name: "Jane", country: "Germany" }).success,
    ).toBe(false);
    expect(
      enquirySchema.safeParse({ consent: true, full_name: "Jane", email: "jane@example.com" })
        .success,
    ).toBe(false);
  });
});
