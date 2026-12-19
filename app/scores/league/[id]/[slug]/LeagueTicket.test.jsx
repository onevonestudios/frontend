import { expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { LeagueTicket } from "./LeagueTicket";

it("shows the selected league's division, platform and season", () => {
    const html = render(<LeagueTicket name="Premier" division="Elite" platform="Xbox" tier="Pro" season="Winter" />);
    for (const label of ["Premier", "Elite division", "Xbox", "Pro", "Winter", "Live refresh"]) {
        expect(html).toContain(label);
    }
});

it("omits the division label when unavailable", () => {
    expect(render(<LeagueTicket name="Cup" tier="Open" season="Season" />)).not.toContain("division");
});
