import { add } from "../src/index.ts";

test("add two numbers", () => {
  expect(add(1, 2)).toEqual(3);
});
