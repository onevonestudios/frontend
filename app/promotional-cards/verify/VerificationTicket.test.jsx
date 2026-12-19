import { expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { normalizeCode, VerificationTicket } from "./VerificationTicket";

const code = "ABCDE12345";
const pass = { valid: true, skillTier: "ELITE", tierType: "LEAGUE", status: "OWNED", provenance: "STORE" };

it("normalizes scanned codes and rejects incomplete or malformed ones", () => {
  expect(normalizeCode(" abcde12345 ")).toBe(code);
  for (const raw of [null, "123", "ABCDE-1234", "ABCDE123456"]) expect(normalizeCode(raw)).toBe("");
  expect(render(<VerificationTicket code="" />)).toContain("?code=XXXXXXXXXX");
});

it("distinguishes loading, verification failure and invalid codes from success", () => {
  expect(render(<VerificationTicket code={code} loading />)).toContain('role="status"');
  const failed = render(<VerificationTicket code={code} failed data={pass} />);
  expect(failed).toContain("Could not verify");
  expect(failed).not.toContain("Verified pass");
  expect(render(<VerificationTicket code={code} data={{ valid: false }} />)).toContain("Unknown or invalid");
});

it("shows pass metadata, eligibility and links back to inventory and home", () => {
  const html = render(<VerificationTicket code={code} data={pass} />);
  for (const value of [code, "ELITE", "LEAGUE", "OWNED", "STORE", "eligibility only", 'href="/dashboard/promotional-cards"', 'href="/"']) {
    expect(html).toContain(value);
  }
});
