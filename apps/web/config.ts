export type StripePlanId = "dev" | "team" | "business" | "enterprise" | "on-prem";

export type StripePlan = {
  id: StripePlanId;
  name: string;
  description: string;
  audience: string;
  priceLabel: string;
  amount: number;
  currency: "CHF";
  interval: "month" | "year";
  isFromPrice?: boolean;
  isFeatured?: boolean;
  priceId: string;
  mode: "subscription";
  cta: string;
  features: string[];
};

const envPriceId = (key: string, fallback: string) => process.env[key] ?? fallback;

const config = {
  appName: "AgentGuard",
  appDescription: "Audit-ready execution control for AI agents.",
  domainName: "agentguard.ai",
  stripe: {
    plans: [
      {
        id: "dev",
        name: "Dev",
        description: "Govern AI coding agents before they reach production systems.",
        audience: "Small software teams",
        priceLabel: "CHF 299 / month",
        amount: 29900,
        currency: "CHF",
        interval: "month",
        priceId: envPriceId("NEXT_PUBLIC_STRIPE_PRICE_DEV_MONTHLY", "price_agentguard_dev_monthly"),
        mode: "subscription",
        cta: "Start Dev checkout",
        features: ["1 workspace", "GitHub and Jira controls", "Policy templates", "30-day audit history"]
      },
      {
        id: "team",
        name: "Team",
        description: "Centralize approvals and audit trails for product and operations teams.",
        audience: "SMBs and product teams",
        priceLabel: "CHF 1'490 / month",
        amount: 149000,
        currency: "CHF",
        interval: "month",
        isFeatured: true,
        priceId: envPriceId("NEXT_PUBLIC_STRIPE_PRICE_TEAM_MONTHLY", "price_agentguard_team_monthly"),
        mode: "subscription",
        cta: "Start Team checkout",
        features: ["5 workspaces", "Slack approval flows", "Risk scoring", "180-day audit history"]
      },
      {
        id: "business",
        name: "Business",
        description: "Add deeper governance for sensitive systems and higher-volume tool calls.",
        audience: "Larger companies",
        priceLabel: "CHF 4'900 / month",
        amount: 490000,
        currency: "CHF",
        interval: "month",
        priceId: envPriceId("NEXT_PUBLIC_STRIPE_PRICE_BUSINESS_MONTHLY", "price_agentguard_business_monthly"),
        mode: "subscription",
        cta: "Start Business checkout",
        features: ["Unlimited workspaces", "Custom connectors", "PII and secret redaction", "1-year audit history"]
      },
      {
        id: "enterprise",
        name: "Enterprise",
        description: "Regulated deployment support, procurement workflows and compliance reporting.",
        audience: "Regulated enterprises",
        priceLabel: "from CHF 48'000 / year",
        amount: 4800000,
        currency: "CHF",
        interval: "year",
        isFromPrice: true,
        priceId: envPriceId("NEXT_PUBLIC_STRIPE_PRICE_ENTERPRISE_YEARLY", "price_agentguard_enterprise_yearly"),
        mode: "subscription",
        cta: "Start Enterprise checkout",
        features: ["SAML and SCIM roadmap", "Dedicated success", "Compliance exports", "Custom retention"]
      },
      {
        id: "on-prem",
        name: "On-Prem",
        description: "Run AgentGuard close to restricted systems with deployment guidance.",
        audience: "Government, banks, hospitals",
        priceLabel: "from CHF 120'000 / year",
        amount: 12000000,
        currency: "CHF",
        interval: "year",
        isFromPrice: true,
        priceId: envPriceId("NEXT_PUBLIC_STRIPE_PRICE_ON_PREM_YEARLY", "price_agentguard_on_prem_yearly"),
        mode: "subscription",
        cta: "Start On-Prem checkout",
        features: ["Private deployment", "Connector runner hardening", "Security review support", "Priority roadmap input"]
      }
    ] satisfies StripePlan[]
  }
};

export const stripePlans = config.stripe.plans;

export default config;
