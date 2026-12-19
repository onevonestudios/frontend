import { expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { VerificationBadge } from "./VerificationBadge";

const data = { roomCode: "AB-12", verificationCode: "001234" };

it("keeps leading zeroes in the broadcast verification code", () => {
    const html = render(<VerificationBadge data={data} />);
    expect(html).toContain("Room AB-12");
    expect(html).toContain("001234");
});

it("replaces stale codes with an error and identifies loading", () => {
    expect(render(<VerificationBadge />)).toContain('role="status"');
    const html = render(<VerificationBadge data={data} error="Link expired" />);
    expect(html).toContain('role="alert"');
    expect(html).toContain("Link expired");
    expect(html).not.toContain("001234");
});
