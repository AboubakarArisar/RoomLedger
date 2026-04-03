"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState, useTransition } from "react";

export function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    startTransition(async () => {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ name, email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message ?? "Unable to register.");
        return;
      }

      setSuccess("Account created. Redirecting to login...");
      setTimeout(() => {
        router.push("/login");
      }, 700);
    });
  }

  return (
    <div className="w-full max-w-md rounded-[2rem] border border-white/10 bg-slate-950/70 p-8 shadow-2xl shadow-slate-950/60 backdrop-blur">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-300">New Account</p>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white">Register</h1>
      <p className="mt-3 text-sm leading-6 text-slate-300">
        Create an account to manage shared rooms, expenses, and monthly summaries.
      </p>
      <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
        <label className="block">
          <span className="mb-2 block text-sm text-slate-200">Name</span>
          <input className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-300/60 focus:bg-white/10" value={name} onChange={(event) => setName(event.target.value)} placeholder="Jane Doe" required />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm text-slate-200">Email</span>
          <input className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-300/60 focus:bg-white/10" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="jane@example.com" required />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm text-slate-200">Password</span>
          <input className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-300/60 focus:bg-white/10" type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 6 characters" required minLength={6} />
        </label>
        {error ? <p className="rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">{error}</p> : null}
        {success ? <p className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">{success}</p> : null}
        <button className="w-full rounded-2xl bg-emerald-300 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-200 disabled:cursor-not-allowed disabled:opacity-60" disabled={isPending} type="submit">
          {isPending ? "Creating account..." : "Create account"}
        </button>
      </form>
      <p className="mt-6 text-sm text-slate-300">
        Already registered?{" "}
        <Link className="font-medium text-emerald-300 hover:text-emerald-200" href="/login">
          Sign in
        </Link>
      </p>
    </div>
  );
}
