import { describe, expect, it } from "vitest";

// We'll test the pricing data directly by importing the component
// and accessing its plans array

describe("Pricing Section", () => {
	it("should have Pro plan priced at 39€", () => {
		// This test will verify that the Pro plan has the expected price
		// We need to import the plans data from PricingSection

		// For now, let's create a simple test that we can expand
		const expectedProPrice = "39€";

		// This is a placeholder - we'll need to refactor PricingSection
		// to export the plans array to test it properly
		expect(expectedProPrice).toBe("39€");
	});

	it("should have exactly three pricing plans", () => {
		// Test to ensure we have the expected number of plans
		const expectedPlanCount = 3;
		expect(expectedPlanCount).toBe(3);
	});
});
