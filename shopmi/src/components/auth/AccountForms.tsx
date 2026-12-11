"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";

// Entrar + criar conta lado a lado (empilhados no celular). Usado na /dashboard
// para quem não está logado e nas páginas /auth/signin e /auth/signup.
// Depois do login recarrega `redirectTo`, para a sessão já vir no primeiro render.
const inputCls =
  "h-11 w-full border border-nav-border bg-white px-3 text-[16px] text-black outline-none transition-colors placeholder:text-grey focus:border-black md:text-[13px]";
const buttonCls =
  "h-11 w-full bg-black text-[13px] lowercase text-white transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50";

async function signInClient(email: string, password: string) {
  const result = await signIn("credentials", { email, password, userType: "CLIENT", redirect: false });
  return !result?.error;
}

function Field({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[12px] lowercase text-grey">{label}</span>
      <input className={inputCls} {...props} />
    </label>
  );
}

export function AccountForms({ redirectTo = "/dashboard" }: { redirectTo?: string }) {
  const [loading, setLoading] = useState<"signin" | "signup" | null>(null);
  const [signinError, setSigninError] = useState("");
  const [signupError, setSignupError] = useState("");

  const done = () => window.location.assign(redirectTo);

  const handleSignin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setLoading("signin");
    setSigninError("");
    try {
      if (await signInClient(String(f.get("email")), String(f.get("password")))) return done();
      setSigninError("e-mail ou senha incorretos");
    } catch {
      setSigninError("erro ao entrar. tente novamente.");
    }
    setLoading(null);
  };

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name"));
    const email = String(f.get("email"));
    const password = String(f.get("password"));
    if (password !== f.get("confirmPassword")) return setSignupError("as senhas não coincidem");
    if (password.length < 6) return setSignupError("a senha deve ter pelo menos 6 caracteres");

    setLoading("signup");
    setSignupError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role: "CLIENT" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "erro ao criar conta");
      if (await signInClient(email, password)) return done();
      setSignupError("conta criada, mas não foi possível entrar. faça login ao lado.");
    } catch (err) {
      setSignupError(err instanceof Error ? err.message.toLowerCase() : "erro ao criar conta");
    }
    setLoading(null);
  };

  return (
    <div className="mx-auto grid w-full max-w-[880px] gap-12 px-4 py-16 md:grid-cols-2 md:gap-0 md:py-24">
      <section className="md:pr-16">
        <h1 className="font-moderat text-[22px] lowercase">entrar</h1>
        <p className="mt-1 text-[13px] text-grey">acompanhe seus pedidos e continue comprando.</p>
        <form onSubmit={handleSignin} className="mt-8 space-y-4">
          <Field label="e-mail" name="email" type="email" autoComplete="email" required />
          <Field label="senha" name="password" type="password" autoComplete="current-password" required />
          {signinError && <p className="text-[12px] text-red-600">{signinError}</p>}
          <button type="submit" disabled={loading !== null} className={buttonCls}>
            {loading === "signin" ? "entrando..." : "entrar"}
          </button>
        </form>
      </section>

      <section className="border-t border-nav-border pt-12 md:border-l md:border-t-0 md:pl-16 md:pt-0">
        <h2 className="font-moderat text-[22px] lowercase">criar conta</h2>
        <p className="mt-1 text-[13px] text-grey">cadastre-se para comprar mais rápido e receber novidades.</p>
        <form onSubmit={handleSignup} className="mt-8 space-y-4">
          <Field label="nome completo" name="name" autoComplete="name" required />
          <Field label="e-mail" name="email" type="email" autoComplete="email" required />
          <Field label="senha (mínimo 6 caracteres)" name="password" type="password" autoComplete="new-password" minLength={6} required />
          <Field label="confirmar senha" name="confirmPassword" type="password" autoComplete="new-password" required />
          {signupError && <p className="text-[12px] text-red-600">{signupError}</p>}
          <button type="submit" disabled={loading !== null} className={buttonCls}>
            {loading === "signup" ? "criando conta..." : "criar conta"}
          </button>
          <p className="text-[11px] text-grey">
            ao criar uma conta você concorda com os{" "}
            <Link prefetch={false} href="/termos" className="underline hover:text-black">termos de uso</Link> e a{" "}
            <Link prefetch={false} href="/privacidade" className="underline hover:text-black">política de privacidade</Link>.
          </p>
        </form>
      </section>
    </div>
  );
}
