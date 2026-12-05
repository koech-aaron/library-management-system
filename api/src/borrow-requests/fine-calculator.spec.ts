
import { calculateFine } from "./fine-calculator";

describe("calculateFine", () => {
  const dueDate = new Date("2026-12-01T00:00:00Z");

  it("should return zero for an on-time return", () => {
    const returnDate = new Date("2026-12-01T00:00:00Z");

    expect(calculateFine(dueDate, returnDate, 50)).toBe(0);
  });

  it("should calculate a fine for a late return", () => {
    const returnDate = new Date("2026-12-04T00:00:00Z");

    expect(calculateFine(dueDate, returnDate, 50)).toBe(150);
  });
});
