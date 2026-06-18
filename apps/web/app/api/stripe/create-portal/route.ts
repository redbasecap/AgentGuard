import { NextRequest, NextResponse } from "next/server";
import { createCustomerPortal } from "../../../../libs/stripe";

export const runtime = "nodejs";

type PortalRequestBody = {
  customerId?: string;
  returnUrl?: string;
};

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
  const body = (await req.json()) as PortalRequestBody;
  const { returnUrl } = body;

  if (!body.customerId) {
    return NextResponse.json({ error: "Stripe customer ID is required" }, { status: 400 });
  }

  if (!isHttpUrl(returnUrl)) {
    return NextResponse.json({ error: "Valid return URL is required" }, { status: 400 });
  }

  try {
    const url = await createCustomerPortal({
      customerId: body.customerId,
      returnUrl
    });

    return NextResponse.json({ url });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create Stripe customer portal";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
