import Stripe from "stripe";

export type CheckoutMode = "payment" | "subscription";

type CheckoutUser = {
  customerId?: string;
  email?: string;
};

type CreateCheckoutParams = {
  priceId: string;
  mode: CheckoutMode;
  successUrl: string;
  cancelUrl: string;
  clientReferenceId?: string;
  couponId?: string;
  metadata?: Record<string, string>;
  user?: CheckoutUser;
};

type CreateCustomerPortalParams = {
  customerId: string;
  returnUrl: string;
};

let stripeClient: Stripe | null = null;

type CheckoutSessionCreateParams = NonNullable<Parameters<Stripe["checkout"]["sessions"]["create"]>[0]>;

const getStripe = () => {
  const secretKey = process.env.STRIPE_SECRET_KEY;

  if (!secretKey) {
    throw new Error("STRIPE_SECRET_KEY is not configured");
  }

  stripeClient ??= new Stripe(secretKey, {
    appInfo: {
      name: "AgentGuard",
      version: "0.1.0"
    }
  });

  return stripeClient;
};

export const createCheckout = async ({
  user,
  mode,
  clientReferenceId,
  successUrl,
  cancelUrl,
  priceId,
  couponId,
  metadata
}: CreateCheckoutParams): Promise<string> => {
  const params: CheckoutSessionCreateParams = {
    mode,
    allow_promotion_codes: true,
    billing_address_collection: "required",
    tax_id_collection: { enabled: true },
    client_reference_id: clientReferenceId,
    line_items: [
      {
        price: priceId,
        quantity: 1
      }
    ],
    discounts: couponId ? [{ coupon: couponId }] : undefined,
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata
  };

  if (user?.customerId) {
    params.customer = user.customerId;
  } else {
    params.customer_email = user?.email;

    if (mode === "payment") {
      params.customer_creation = "always";
      params.payment_intent_data = {
        setup_future_usage: "on_session"
      };
    }
  }

  if (mode === "subscription" && metadata) {
    params.subscription_data = { metadata };
  }

  const session = await getStripe().checkout.sessions.create(params);

  if (!session.url) {
    throw new Error("Stripe did not return a checkout URL");
  }

  return session.url;
};

export const createCustomerPortal = async ({
  customerId,
  returnUrl
}: CreateCustomerPortalParams): Promise<string> => {
  const portalSession = await getStripe().billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl
  });

  return portalSession.url;
};

export const findCheckoutSession = async (sessionId: string) =>
  getStripe().checkout.sessions.retrieve(sessionId, {
    expand: ["line_items.data.price"]
  });

export const constructStripeWebhookEvent = (body: string, signature: string) => {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    throw new Error("STRIPE_WEBHOOK_SECRET is not configured");
  }

  return getStripe().webhooks.constructEvent(body, signature, webhookSecret);
};
