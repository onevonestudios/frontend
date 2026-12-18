import { expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { RoomPass } from "./RoomPass";

it("labels the code field and enables a complete invite", () => {
  const html = render(<RoomPass code="AB1234" joining={false} />);
  expect(html).toContain('for="room-code"');
  expect(html).toContain('id="room-code"');
  expect(html).toContain('value="AB1234"');
  expect(html).toContain('type="submit"');
  expect(html).not.toContain('disabled=""');
});

it("blocks incomplete codes and duplicate submissions", () => {
  for (const code of ["", "ABC12"]) {
    expect(render(<RoomPass code={code} />)).toContain('disabled=""');
  }
  const pending = render(<RoomPass code="ABC123" joining />);
  expect(pending).toContain('disabled=""');
  expect(pending).toContain("Joining");
});
