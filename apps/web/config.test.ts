import { describe, expect, it } from "vitest";
import config from "./config";

describe("AgentGuard Stripe pricing config", () => {
  it("defines the public AgentGuard plans in CHF", () => {
    expect(config.stripe.plans.map((plan) => plan.name)).toEqual([
      "Dev",
      "Team",
      "Business",
      "Enterprise",
      "On-Prem"
    ]);

    expect(config.stripe.plans.map((plan) => plan.priceLabel)).toEqual([
      "CHF 299 / month",
      "CHF 1'490 / month",
      "CHF 4'900 / month",
      "from CHF 48'000 / year",
      "from CHF 120'000 / year"
    ]);

    expect(config.stripe.plans).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: "dev", amount: 29900, interval: "month" }),
        expect.objectContaining({ id: "team", amount: 149000, interval: "month" }),
        expect.objectContaining({ id: "business", amount: 490000, interval: "month" }),
        expect.objectContaining({ id: "enterprise", amount: 4800000, interval: "year", isFromPrice: true }),
        expect.objectContaining({ id: "on-prem", amount: 12000000, interval: "year", isFromPrice: true })
      ])
    );
  });
});
