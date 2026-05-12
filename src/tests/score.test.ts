import { describe, expect, it } from "vitest";
import { checkTolerance } from "../lib/score";

describe("checkTolerance", () => {
	it("should return true when scores are within tolerance (0.2 for scores >= 9.5)", () => {
		expect(checkTolerance(9.7, 9.5)).toBe(true);
		expect(checkTolerance(9.5, 9.7)).toBe(true);
		expect(checkTolerance(9.8, 9.6)).toBe(true);
	});

	it("should return false when scores are outside tolerance (0.2 for scores >= 9.5)", () => {
		expect(checkTolerance(9.8, 9.5)).toBe(false);
		expect(checkTolerance(10.0, 9.75)).toBe(false);
	});

	it("should return true when scores are within tolerance (0.3 for scores >= 8.8 and < 9.5)", () => {
		expect(checkTolerance(9.2, 8.9)).toBe(true);
		expect(checkTolerance(8.9, 9.2)).toBe(true);
		expect(checkTolerance(9.4, 9.1)).toBe(true);
	});

	it("should return false when scores are outside tolerance (0.3 for scores >= 8.8 and < 9.5)", () => {
		expect(checkTolerance(9.4, 9.0)).toBe(false);
		expect(checkTolerance(9.0, 9.4)).toBe(false);
	});

	it("should return true when scores are within tolerance (0.5 for scores < 8.8)", () => {
		expect(checkTolerance(8.5, 8.0)).toBe(true);
		expect(checkTolerance(8.0, 8.5)).toBe(true);
		expect(checkTolerance(7.0, 7.5)).toBe(true);
	});

	it("should return false when scores are outside tolerance (0.5 for scores < 8.8)", () => {
		expect(checkTolerance(8.7, 8.1)).toBe(false);
		expect(checkTolerance(7.0, 7.6)).toBe(false);
	});

	it("should return false for scores above 10", () => {
		expect(checkTolerance(10.1, 10.0)).toBe(false);
	});
});
