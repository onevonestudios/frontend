import { expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { TriviaQuestion } from "@/components/trivia/TriviaQuestion";
import { QualificationTable } from "./QualificationTable";

it("keeps regular and knockout answer groups separate, including a first-option selection", () => {
    const question = { index: 1, stem: "Which team?", options: ["United", "City"] };
    const regular = render(<TriviaQuestion question={question} name="trivia-option" selected={0} />);
    const knockout = render(<TriviaQuestion question={question} name="ko" selected={null} />);
    expect(regular).toContain("<legend");
    expect(regular).toMatch(/Which team\?.*name="trivia-option".*checked=""[^>]*value="0".*United.*City/);
    expect(regular.match(/checked=/g)).toHaveLength(1);
    expect(knockout).toContain('name="ko"');
    expect(knockout).not.toContain("checked=");
});

it("renders qualification rank, days and points from the board", () => {
    const html = render(<QualificationTable rows={[
        { userId: "1", displayName: "Alex", rank: 3, qualifiedDays: 2, points: 0 },
    ]} />);
    expect(html).toMatch(/>3<.*Alex.*>2<.*>0</);
});

it("distinguishes unavailable standings from an empty table", () => {
    expect(render(<QualificationTable rows={[]} loading />)).toContain("Loading standings");
    expect(render(<QualificationTable rows={[]} failed />)).toContain('role="alert"');
    expect(render(<QualificationTable rows={[]} />)).toContain("No qualified players yet");
});
