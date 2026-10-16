"use client";

import { useState } from "react";

export interface NewsletterContent {
  heading: string;
  perks: string[];
  disclaimer: string;
}

export function NewsletterSignup({ newsletter }: { newsletter: NewsletterContent }) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handler ported from NewFooter.tsx: POST /api/newsletter with loading /
  // success / error states, keeping the about:blank visual.
  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || isSubmitting) return;

    setIsSubmitting(true);
    setError(false);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setSubscribed(true);
        setEmail("");
        setTimeout(() => setSubscribed(false), 4000);
      } else {
        setError(true);
      }
    } catch {
      setError(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mx-auto w-full max-w-[563px] px-4 py-[120px] text-center">
      <h2 className="font-moderat text-[17px] leading-[1.3]">{newsletter.heading}</h2>

      <ul className="mt-4 space-y-1 text-[12px] text-grey">
        {newsletter.perks.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>

      <form className="mt-8 flex flex-col gap-3" onSubmit={handleSubscribe}>
        <input
          type="email"
          required
          placeholder="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="h-[50px] border-b border-black bg-transparent px-2 text-center text-[16px] md:text-[14px] outline-none placeholder:text-grey"
        />
        <input
          type="tel"
          placeholder="phone number"
          className="h-[50px] border-b border-black bg-transparent px-2 text-center text-[16px] md:text-[14px] outline-none placeholder:text-grey"
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 grid h-10 place-items-center border border-black bg-black px-[30px] text-[14px] text-white transition-colors duration-75 hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? "enviando…" : "cadastrar"}
        </button>
      </form>

      {subscribed && (
        <p className="mt-4 text-[12px] text-black">obrigado por se cadastrar!</p>
      )}
      {error && (
        <p className="mt-4 text-[12px] text-grey">não foi possível cadastrar. tente novamente.</p>
      )}

      <p className="mt-6 text-[11px] leading-[1.4] text-grey">{newsletter.disclaimer}</p>
    </section>
  );
}
