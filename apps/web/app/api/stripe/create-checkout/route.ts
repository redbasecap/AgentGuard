import { NextRequest, NextResponse } from "next/server";
import config from "../../../../config";
import { createCheckout, type CheckoutMode } from "../../../../libs/stripe";

export const runtime = "nodejs";

type CheckoutRequestBody = {
  priceId?: string;
  mode?: CheckoutMode;
  successUrl?: string;
  cancelUrl?: string;
};

const checkoutModes = new Set<CheckoutMode>(["payment", "subscription"]);

const isHttpUrl = (value: string | undefined): value is string => {
  if (!value) {
    return false;
  }

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

export async function POST(req: NextRequest) {
  const body = (await req.json()) as CheckoutRequestBody;
  const plan = config.stripe.plans.find((candidate) => candidate.priceId === body.priceId);
  const { cancelUrl, successUrl } = body;

  if (!body.priceId || !plan) {
    return NextResponse.json({ error: "A valid Stripe price ID is required" }, { status: 400 });
  }

  if (!isHttpUrl(successUrl) || !isHttpUrl(cancelUrl)) {
    return NextResponse.json({ error: "Valid success and cancel URLs are required" }, { status: 400 });
  }

  const mode = body.mode ?? plan.mode;

  if (!checkoutModes.has(mode) || mode !== plan.mode) {
    return NextResponse.json({ error: "Checkout mode must match the selected plan" }, { status: 400 });
  }

  try {
    const url = await createCheckout({
      priceId: plan.priceId,
      mode,
      successUrl,
      cancelUrl,
      clientReferenceId: plan.id,
      metadata: {
        planId: plan.id,
        planName: plan.name
      }
    });

    return NextResponse.json({ url });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create Stripe checkout";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
