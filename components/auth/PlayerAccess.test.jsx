import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { FormProvider, useForm } from "react-hook-form";
import { AccessMethods, AccessSubmit, PlayerAccess } from "./PlayerAccess";
import { EmailCredentials } from "./EmailCredentials";

function Credentials({ mode }) {
  const form = useForm({ defaultValues: { email: "", password: "" } });
  return (
    <PlayerAccess mode={mode}>
      <AccessMethods mode={mode} busy={false} />
      <FormProvider {...form}>
        <EmailCredentials registering={mode === "signup"} disabled={false} />
      </FormProvider>
    </PlayerAccess>
  );
}

describe("Console player access", () => {
  it("links recovery back to sign in and disables the action while sending", () => {
    const html = render(
      <PlayerAccess mode="recovery">
        <AccessSubmit mode="recovery" busy={false} />
      </PlayerAccess>
    );
    expect(html).toContain('href="/signin"');
    expect(html).toContain("Forgot password");
    expect(html).toContain("Send reset link");
    const busy = render(<AccessSubmit mode="recovery" busy />);
    expect(busy).toContain("Sending link");
    expect(busy).toContain("disabled");
  });

  it("offers recovery, registration and all three providers on sign in", () => {
    const html = render(<Credentials mode="signin" />);
    expect(html).toContain('href="/forgot-password"');
    expect(html).toContain('href="/signup"');
    expect(html).toContain("current-password");
    for (const provider of ["Discord", "Twitch", "YouTube"]) {
      expect(html).toContain(`aria-label="Sign in with ${provider}"`);
    }
    const id = html.match(/for="([^"]+)">Email address/)[1];
    expect(html).toContain(`id="${id}"`);
  });

  it("shows password guidance and a return link only on registration", () => {
    const html = render(<Credentials mode="signup" />);
    expect(html).toContain('href="/signin"');
    expect(html).toContain("new-password");
    expect(html).toContain("At least 8 characters");
    expect(html).not.toContain("/forgot-password");
  });

  it("disables submission before consent and during requests", () => {
    expect(render(<AccessSubmit mode="signup" disabled />)).toContain("disabled");
    expect(render(<AccessSubmit mode="signup" />)).not.toContain("disabled");
    const busy = render(<AccessSubmit mode="signin" busy />);
    expect(busy).toContain("disabled");
    expect(busy).toContain("Signing in");
  });

  it("keeps navigation available while loading without exposing a submit action", () => {
    const html = render(<PlayerAccess mode="signin" />);
    expect(html).toContain('role="status"');
    expect(html).toContain('href="/signup"');
    expect(html).not.toContain('type="submit"');
  });
});
