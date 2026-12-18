import { it, expect } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { TrustActivity, TrustPass } from "./TrustPass";

it("renders the score and only the benefits granted by the API", () => {
  const html = render(<TrustPass reputation={{ reputationScore: 940, tier: "TRUSTED", proofReduction: true }} />);
  expect(html).toContain('value="940"');
  expect(html).toContain("Reduced proof");
  expect(html).not.toContain("Challenge exempt");
  expect(html).not.toContain("All matches reviewed");
});

it("keeps mandatory review visible even at zero score", () => {
  const html = render(<TrustPass reputation={{ reputationScore: 0, tier: "RESTRICTED", mandatoryReview: true }} />);
  expect(html).toContain('value="0"');
  expect(html).toContain("All matches reviewed");
});

it("shows signed changes and the resulting score", () => {
  const items = [4, 0, -9].map((scoreDelta, id) => ({
    id, scoreDelta, event: "MATCH_VERIFIED", scoreAfter: 500, createdAt: "2026-05-10T18:00:00Z",
  }));
  const html = render(<TrustActivity items={items} />);
  for (const value of ["+4", "0", "-9", "500"]) expect(html).toContain(`>${value}<`);
});

it("separates loading and network failures from empty activity", () => {
  expect(render(<TrustActivity loading />)).toContain('role="status"');
  expect(render(<TrustActivity retry={() => {}} />)).toContain("Try again");
  expect(render(<TrustActivity items={[]} />)).toContain("No reputation changes");
});
