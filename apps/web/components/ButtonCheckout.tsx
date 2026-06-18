"use client";

import { KeyboardEvent, useState } from "react";
import { ArrowRight, CheckCircle2, LoaderCircle } from "lucide-react";
import type { StripePlan } from "../config";

type ButtonCheckoutProps = {
  plan: StripePlan;
};

const checkoutCopy = {
  idle: "Start checkout",
  loading: "Opening Stripe",
  error: "Checkout unavailable"
};

export function ButtonCheckout({ plan }: ButtonCheckoutProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCheckout = async () => {
    if (isLoading) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const successUrl = new URL(window.location.href);
      successUrl.hash = "";
      successUrl.searchParams.set("checkout", "success");
      successUrl.searchParams.set("plan", plan.id);

      const cancelUrl = new URL(window.location.href);
      cancelUrl.hash = "pricing";
      const response = await fetch("/api/stripe/create-checkout", {
        method: "POST",
        headers: {
          "content-type": "application/json"
        },
        body: JSON.stringify({
          priceId: plan.priceId,
          mode: plan.mode,
          successUrl: successUrl.toString(),
          cancelUrl: cancelUrl.toString()
        })
      });

      const payload = (await response.json()) as { url?: string; error?: string };

      if (!response.ok || !payload.url) {
        throw new Error(payload.error ?? "Stripe checkout could not be created");
      }

      window.location.assign(payload.url);
    } catch (checkoutError) {
      setError(checkoutError instanceof Error ? checkoutError.message : "Stripe checkout could not be created");
      setIsLoading(false);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      void handleCheckout();
    }
  };

  return (
    <article
      role="button"
      tabIndex={0}
      aria-label={`${plan.name} Stripe checkout`}
      aria-busy={isLoading}
      onClick={() => void handleCheckout()}
      onKeyDown={handleKeyDown}
      className={`group flex h-full cursor-pointer flex-col rounded-lg border p-5 text-left outline-none transition ${
        plan.isFeatured
          ? "border-signal/70 bg-signal/10 shadow-signal"
          : "border-line bg-panel/80 hover:border-signal/50"
      } focus-visible:ring-2 focus-visible:ring-signal`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-semibold">{plan.name}</h3>
          <p className="mt-3 text-sm leading-6 text-slate-400">{plan.audience}</p>
        </div>
        {plan.isFeatured && (
          <span className="rounded-md border border-signal/40 bg-signal/15 px-2 py-1 text-xs font-semibold text-signal">
            Popular
          </span>
        )}
      </div>

      <p className="mt-5 text-2xl font-semibold text-white">{plan.priceLabel}</p>
      <p className="mt-4 min-h-[72px] text-sm leading-6 text-slate-400">{plan.description}</p>

      <div className="mt-5 flex flex-1 flex-col gap-3">
        {plan.features.map((feature) => (
          <div key={feature} className="flex items-start gap-2 text-sm text-slate-300">
            <CheckCircle2 className="mt-0.5 shrink-0 text-approve" size={16} />
            <span>{feature}</span>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-lg border border-signal/40 bg-signal px-4 py-3 font-semibold text-ink transition group-hover:bg-cyan-300">
        <span className="flex items-center justify-center gap-2">
          {isLoading ? (
            <>
              <LoaderCircle className="animate-spin" size={17} />
              {checkoutCopy.loading}
            </>
          ) : (
            <>
              {plan.cta || checkoutCopy.idle}
              <ArrowRight size={17} />
            </>
          )}
        </span>
      </div>

      {error && <p className="mt-3 text-sm leading-5 text-danger">{checkoutCopy.error}: {error}</p>}
    </article>
  );
}

export default ButtonCheckout;
