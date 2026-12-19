import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { AccessTicket, SetupFields, TicketAction, TicketLink, TicketLoading } from "./AccessTicket";

describe("Account access tickets", () => {
  it("keeps help and handbook links accessible during loading without a submit action", () => {
    const html = render(<TicketLoading />);
    expect(html).toContain('role="status"');
    expect(html).toContain('href="/support"');
    expect(html).toContain('href="/how-it-works"');
    expect(html).not.toContain('type="submit"');
  });

  it("announces failed sign-in and offers a way back", () => {
    const html = render(
      <AccessTicket label="Player sign in" title="Sign in failed" alert>
        <p>Authorization was cancelled.</p>
        <TicketLink />
      </AccessTicket>
    );
    expect(html).toContain('role="alert"');
    expect(html).toContain("Authorization was cancelled.");
    expect(html).toContain('href="/signin"');
    expect(render(<TicketLink href="/dashboard">Go to dashboard</TicketLink>)).toContain('href="/dashboard"');
  });

  it("distinguishes incomplete codes, pending requests and non-submit actions", () => {
    const incomplete = render(<TicketAction disabled busy={false}>Verify email</TicketAction>);
    expect(incomplete).toContain('type="submit"');
    expect(incomplete).toContain("disabled");
    expect(incomplete).toContain('aria-busy="false"');
    const pending = render(<TicketAction busy onClick={() => {}}>Cancelling…</TicketAction>);
    expect(pending).toContain('type="button"');
    expect(pending).toContain('aria-busy="true"');
    expect(pending).toContain("disabled");
    expect(render(<TicketAction busy={false}>Set password</TicketAction>)).not.toContain("disabled");
  });

  it("labels both password fields and announces password errors", () => {
    const props = { values: { password: "", confirmPassword: "" }, onChange: () => {} };
    const invalid = render(<SetupFields {...props} error="Passwords do not match." />);
    expect(invalid).toContain('for="password"');
    expect(invalid).toContain('for="confirmPassword"');
    expect(invalid.match(/new-password/g)).toHaveLength(2);
    expect(invalid).toContain('role="alert"');
    expect(invalid).toContain("Passwords do not match.");
    const setup = render(<SetupFields {...props} disabled error="" />);
    expect(setup).toContain("a letter and a number");
    expect(setup.match(/<input[^>]*disabled/g)).toHaveLength(2);
    expect(setup).not.toContain('role="alert"');
  });
});
