import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import config from "../../../../config";
import { constructStripeWebhookEvent, findCheckoutSession } from "../../../../libs/stripe";

export const runtime = "nodejs";

const customerIdFrom = (value: string | Stripe.Customer | Stripe.DeletedCustomer | null) => {
  if (!value) {
    return null;
  }

  if (typeof value === "string") {
    return value;
  }

  return value.id;
};

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing Stripe signature" }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = constructStripeWebhookEvent(body, signature);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Stripe webhook signature verification failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const checkoutSession = event.data.object as Stripe.Checkout.Session;
        const expandedSession = await findCheckoutSession(checkoutSession.id);
        const priceId = expandedSession.line_items?.data[0]?.price?.id;
        const plan = config.stripe.plans.find((candidate) => candidate.priceId === priceId);

        console.info("Stripe checkout completed", {
          sessionId: checkoutSession.id,
          customerId: customerIdFrom(expandedSession.customer),
          priceId,
          planId: plan?.id ?? checkoutSession.metadata?.planId
        });
        break;
      }

      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        console.info("Stripe subscription event received", {
          eventType: event.type,
          subscriptionId: subscription.id,
          customerId: customerIdFrom(subscription.customer)
        });
        break;
      }

      case "invoice.paid":
      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        console.info("Stripe invoice event received", {
          eventType: event.type,
          invoiceId: invoice.id,
          customerId: customerIdFrom(invoice.customer)
        });
        break;
      }

      default:
        console.info("Unhandled Stripe webhook event", { eventType: event.type });
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to handle Stripe webhook";
    return NextResponse.json({ error: message }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
