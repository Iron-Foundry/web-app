import { afterEach, expect, spyOn, test } from "bun:test";
import { cleanup, render } from "@testing-library/react";
import { Timeline } from "@/components/calendar/Timeline";

afterEach(cleanup);

/** Newer browsers return a promise from `scrollTo`, and React calls what an effect returns. */
test("the timeline closes when scrolling returns a promise", () => {
  const scroll = spyOn(Element.prototype, "scrollTo").mockImplementation((() => Promise.resolve()) as unknown as typeof Element.prototype.scrollTo);
  const { unmount } = render(<Timeline events={[]} now={new Date("2030-01-07T12:00:00Z")} openEvent={() => {}} />);
  expect(scroll).toHaveBeenCalled();
  expect(unmount).not.toThrow();
  scroll.mockRestore();
});
